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

function Set-AndroidEnvVars {
    param(
        [Parameter(Mandatory)][string]$SdkPath,
        [Parameter(Mandatory)][string]$JavaHomePath
    )
    $desired = @{
        ANDROID_HOME = $SdkPath
        JAVA_HOME    = $JavaHomePath
    }
    foreach ($name in $desired.Keys) {
        $current = [System.Environment]::GetEnvironmentVariable($name, 'Process')
        if ($current) {
            Write-Host "$name already set to $current, leaving it"
            continue
        }
        $value = $desired[$name]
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
    "no" | & $avdmanagerPath create avd -n $AvdName -k $SystemImage -d pixel_6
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

function Install-ProjectDependencies {
    npm install
    npx playwright install --with-deps chromium
}

if ($MyInvocation.InvocationName -ne '.') {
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

    $javaCommand = Get-Command java -ErrorAction SilentlyContinue
    if ($javaCommand) {
        # java.exe lives in <JAVA_HOME>\bin
        $javaHomePath = Split-Path (Split-Path $javaCommand.Source -Parent) -Parent
    } else {
        Write-Warning "JAVA_HOME could not be auto-detected (no 'java' found on PATH) - set it manually if needed"
        $javaHomePath = ''
    }
    Set-AndroidEnvVars -SdkPath $sdkPath -JavaHomePath $javaHomePath
    Install-CmdlineToolsIfMissing -SdkPath $sdkPath
    New-AvdIfMissing -SdkPath $sdkPath
    Install-ProjectDependencies
}
