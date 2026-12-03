function Test-Prerequisite {
    param(
        [Parameter(Mandatory)][string]$Name,
        [Parameter(Mandatory)][string]$Command,
        [Parameter(Mandatory)][string]$DownloadUrl
    )
    if (Get-Command $Command -ErrorAction SilentlyContinue) {
        return $true
    }
    Write-Warning "$Name not found. Download: $DownloadUrl"
    return $false
}

function Get-AndroidSdkPath {
    $sdkPath = "$env:LOCALAPPDATA\Android\Sdk"
    if (Test-Path $sdkPath) {
        return $sdkPath
    }
    return $null
}

function Get-ExistingEnvValue {
    param(
        [Parameter(Mandatory)][string]$Name
    )
    foreach ($scope in 'Process', 'User', 'Machine') {
        $value = [System.Environment]::GetEnvironmentVariable($Name, $scope)
        if ($value) {
            return $value
        }
    }
    return $null
}

function Set-AndroidEnvVars {
    param(
        [Parameter(Mandatory)][string]$SdkPath,
        [Parameter(Mandatory)][string]$JavaHomePath
    )
    $desired = [ordered]@{
        ANDROID_HOME = @{ Value = $SdkPath; IsValid = { param($p) Test-Path $p } }
        JAVA_HOME    = @{ Value = $JavaHomePath; IsValid = { param($p) Test-Path (Join-Path $p 'bin\java.exe') } }
    }
    foreach ($name in $desired.Keys) {
        $current = Get-ExistingEnvValue -Name $name
        if ($current) {
            # Found only in a persisted scope (User/Machine), not this process's own
            # copy - make it visible here too so the rest of this run sees it.
            [System.Environment]::SetEnvironmentVariable($name, $current, 'Process')
            if (-not (& $desired[$name].IsValid $current)) {
                Write-Warning "$name is set to '$current', but that path does not look valid. Leaving it as-is - fix it manually if this is wrong (auto-detected value would have been '$($desired[$name].Value)')."
            }
            Write-Host "$name already set to $current, leaving it"
            continue
        }
        $value = $desired[$name].Value
        setx $name $value | Out-Null
        [System.Environment]::SetEnvironmentVariable($name, $value, 'Process')
        Write-Host "$name set to $value"
    }
}

function Install-CmdlineToolsIfMissing {
    param(
        [Parameter(Mandatory)][string]$SdkPath
    )
    $avdmanagerPath = "$SdkPath\cmdline-tools\latest\bin\avdmanager.bat"
    if (Test-Path $avdmanagerPath) {
        Write-Host "cmdline-tools already present"
        return
    }
    $zipUrl = 'https://dl.google.com/android/repository/commandlinetools-win-9862592_latest.zip'
    $zipPath = Join-Path $env:TEMP 'commandlinetools-win-9862592_latest.zip'
    try {
        Invoke-WebRequest -Uri $zipUrl -OutFile $zipPath
    } catch {
        throw "Network error downloading cmdline-tools: $_"
    }
    $extractDir = Join-Path $env:TEMP 'qa-automation-cmdline-tools-extract'
    Expand-Archive -Path $zipPath -DestinationPath $extractDir -Force
    $destination = "$SdkPath\cmdline-tools\latest"
    New-Item -ItemType Directory -Path (Split-Path $destination -Parent) -Force | Out-Null
    Move-Item -Path (Join-Path $extractDir 'cmdline-tools') -Destination $destination -Force
}

function New-AvdIfMissing {
    param(
        [Parameter(Mandatory)][string]$SdkPath,
        [string]$AvdName = 'qa_automation_avd',
        [string]$SystemImage = 'system-images;android-33;google_apis;x86_64'
    )
    $avdmanagerPath = "$SdkPath\cmdline-tools\latest\bin\avdmanager.bat"
    $existing = & $avdmanagerPath list avd
    if ($existing -match [regex]::Escape($AvdName)) {
        Write-Host "AVD $AvdName already exists"
        return
    }

    $imageParts = $SystemImage -split ';'
    $imagePath = "$SdkPath\system-images\$($imageParts[1])\$($imageParts[2])\$($imageParts[3])"
    if (-not (Test-Path $imagePath)) {
        throw "System image '$SystemImage' is not installed - open Android Studio's SDK Manager and install it (SDK Platforms tab, API 33, Google APIs x86_64), then re-run this script."
    }

    "no" | & $avdmanagerPath create avd -n $AvdName -k $SystemImage -d pixel_6
    if ($LASTEXITCODE -ne 0) {
        throw "avdmanager create avd failed (exit $LASTEXITCODE)"
    }
}

function Test-RamAndVirtualization {
    $info = systeminfo
    $totalLine = $info | Where-Object { $_ -match 'Total Physical Memory' }
    $freeLine = $info | Where-Object { $_ -match 'Available Physical Memory' }
    Write-Host $totalLine
    Write-Host $freeLine

    try {
        $whpx = Get-WindowsOptionalFeature -Online -FeatureName HypervisorPlatform -ErrorAction Stop
        Write-Host "Windows Hypervisor Platform: $($whpx.State)"
    } catch {
        Write-Host "Could not check Windows Hypervisor Platform state - run as Administrator to check"
    }
}

function Get-JavaHomePathOrNull {
    $javaCommand = Get-Command java -ErrorAction SilentlyContinue
    if ($javaCommand) {
        # java.exe lives in <JAVA_HOME>\bin
        return Split-Path (Split-Path $javaCommand.Source -Parent) -Parent
    }
    $studioJbr = "$env:ProgramFiles\Android\Android Studio\jbr"
    if (Test-Path "$studioJbr\bin\java.exe") {
        return $studioJbr
    }
    return $null
}

function Install-ProjectDependencies {
    Push-Location (Split-Path $PSScriptRoot -Parent)
    try {
        npm install
        if ($LASTEXITCODE -ne 0) {
            throw "npm install failed (exit $LASTEXITCODE)"
        }
        npx playwright install --with-deps chromium
        if ($LASTEXITCODE -ne 0) {
            throw "npx playwright install failed (exit $LASTEXITCODE)"
        }
    } finally {
        Pop-Location
    }
}

if ($MyInvocation.InvocationName -ne '.') {
    $ErrorActionPreference = 'Stop'
    try {
        Test-RamAndVirtualization

        $nodeOk = Test-Prerequisite -Name 'Node.js' -Command 'node' -DownloadUrl 'https://nodejs.org'
        $gitOk = Test-Prerequisite -Name 'Git' -Command 'git' -DownloadUrl 'https://git-scm.com'
        if (-not $nodeOk -or -not $gitOk) {
            Write-Error "Missing prerequisite(s) - install the tool(s) reported above, then re-run this script."
            exit 1
        }

        $sdkPath = Get-AndroidSdkPath
        if (-not $sdkPath) {
            Write-Error "Android SDK not found - install Android Studio first, then re-run this script."
            exit 1
        }

        $javaHomePath = Get-JavaHomePathOrNull
        if (-not $javaHomePath) {
            Write-Error "Java not found - no 'java' on PATH and no bundled Android Studio JDK found. Install a JDK (Android Studio bundles one), then re-run this script."
            exit 1
        }
        Set-AndroidEnvVars -SdkPath $sdkPath -JavaHomePath $javaHomePath
        Install-CmdlineToolsIfMissing -SdkPath $sdkPath
        New-AvdIfMissing -SdkPath $sdkPath
        Install-ProjectDependencies
    } catch {
        Write-Error "Setup failed: $_"
        exit 1
    }
}
