// Named cucumber.config.cjs (not cucumber.cjs/.js/.mjs/.json) deliberately:
// @cucumber/cucumber auto-discovers those default filenames from the
// current working directory, and `npm run test:mobile` (wdio) runs from
// this same repo root. If this file were auto-discoverable, wdio's
// cucumber framework would silently merge this web-only profile's
// `web/features/**/*.feature` into the mobile run too. See the ledger's
// "Task 4 resumed" section for how this was found.
module.exports = {
  default: [
    '--require-module ts-node/register',
    '--require web/support/**/*.ts',
    '--require web/step-definitions/**/*.ts',
    '--format html:reports/web/cucumber-report.html',
    '--format summary',
    'web/features/**/*.feature',
  ].join(' '),
}
