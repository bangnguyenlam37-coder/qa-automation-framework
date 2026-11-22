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
