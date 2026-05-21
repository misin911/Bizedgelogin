// tests/helpers/notifier.js
// Notification helper — logs test results to console (extensible to email later)

/**
 * Logs a formatted test-run summary to the console.
 * @param {Object} summary
 * @param {string} summary.suite       - Suite name
 * @param {number} summary.passed      - Number of passed tests
 * @param {number} summary.failed      - Number of failed tests
 * @param {string[]} summary.failures  - Array of failure messages
 * @param {number} summary.durationMs  - Total run duration in ms
 */
function notify(summary) {
  const status = summary.failed === 0 ? '✅ ALL PASSED' : '❌ FAILURES DETECTED';
  const sep = '─'.repeat(60);

  console.log('\n' + sep);
  console.log(`  🔔  BIZEDGE TEST NOTIFICATION`);
  console.log(sep);
  console.log(`  Suite    : ${summary.suite}`);
  console.log(`  Status   : ${status}`);
  console.log(`  Passed   : ${summary.passed}`);
  console.log(`  Failed   : ${summary.failed}`);
  console.log(`  Duration : ${(summary.durationMs / 1000).toFixed(2)}s`);
  console.log(`  Time     : ${new Date().toISOString()}`);

  if (summary.failures.length > 0) {
    console.log(`\n  Failure Details:`);
    summary.failures.forEach((msg, i) => {
      console.log(`  [${i + 1}] ${msg}`);
    });
  }

  console.log(sep + '\n');

  // ── Future email hook ──────────────────────────────────────────────────────
  // To send a real email, swap this block in (e.g. nodemailer / SendGrid):
  //
  // const nodemailer = require('nodemailer');
  // const transporter = nodemailer.createTransport({ ... });
  // await transporter.sendMail({
  //   from: 'ci@yourcompany.com',
  //   to:   'team@yourcompany.com',
  //   subject: `[BizEdge Tests] ${status} — ${summary.suite}`,
  //   text: JSON.stringify(summary, null, 2),
  // });
}

module.exports = { notify };
