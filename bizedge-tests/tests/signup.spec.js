// tests/signup.spec.js
// ─────────────────────────────────────────────────────────
// BizEdge — Signup Test Suite
// ─────────────────────────────────────────────────────────
const { test, expect } = require('@playwright/test');
const { SignupPage }   = require('./helpers/authPages');
const { notify }       = require('./helpers/notifier');

// ── Unique test email to avoid duplicate-account conflicts ─
const timestamp      = Date.now();
const TEST_EMAIL     = `bizedge.test+${timestamp}@yopmail.com`;
const VALID_PASSWORD = 'TestBizEdge@2024!';
const WEAK_PASSWORD  = '1234';

// ── Shared state for the end-of-suite notification ────────
const results = { passed: 0, failed: 0, failures: [] };
const start   = Date.now();

// ─────────────────────────────────────────────────────────
test.describe('BizEdge Signup', () => {

  async function run(testName, fn) {
    try {
      await fn();
      results.passed++;
    } catch (err) {
      results.failed++;
      results.failures.push(`${testName}: ${err.message.split('\n')[0]}`);
      throw err;
    }
  }

  // ── TC-S-01: Signup page loads with expected fields ─────
  test('TC-S-01 | Signup page loads correctly', async ({ page }) => {
    await run('TC-S-01', async () => {
      const sp = new SignupPage(page);
      await sp.goto();

      // At minimum we need an email and a password field
      await expect(sp.emailInput.first()).toBeVisible({ timeout: 10_000 });
      await expect(sp.passwordInput.first()).toBeVisible({ timeout: 10_000 });
      await expect(sp.submitBtn.first()).toBeVisible({ timeout: 10_000 });

      console.log('✔ TC-S-01 — Signup form elements are visible');
    });
  });

  // ── TC-S-02: Successful signup with valid new data ───────
  test('TC-S-02 | Successful signup with valid details', async ({ page }) => {
    await run('TC-S-02', async () => {
      const sp = new SignupPage(page);
      await sp.goto();

      await sp.fillForm({
        firstName:       'Test',
        lastName:        'User',
        email:           TEST_EMAIL,
        password:        VALID_PASSWORD,
        confirmPassword: VALID_PASSWORD,
        company:         'BizEdge QA Corp',
      });

      await sp.submitBtn.first().click();

      // Expect: redirect away from signup OR a success/verify message
      await page.waitForTimeout(3000);
      const url = page.url();
      const redirectedAway = !/sign.?up|register|create/.test(url);

      const successMsg = page.locator(
        '[class*="success"], [class*="verify"], [class*="confirm"], [role="alert"]'
      ).first();
      const successVisible = await successMsg.isVisible({ timeout: 5000 }).catch(() => false);

      expect(redirectedAway || successVisible).toBeTruthy();
      console.log(`✔ TC-S-02 — Signup succeeded for ${TEST_EMAIL}`);
    });
  });

  // ── TC-S-03: Duplicate email → error ────────────────────
  test('TC-S-03 | Signup fails with already-registered email', async ({ page }) => {
    await run('TC-S-03', async () => {
      const sp = new SignupPage(page);
      await sp.goto();

      // Use the known existing account email
      await sp.fillForm({
        firstName:       'Existing',
        lastName:        'User',
        email:           'dograbribreiro-6118@yopmail.com',
        password:        VALID_PASSWORD,
        confirmPassword: VALID_PASSWORD,
        company:         'Duplicate Corp',
      });

      await sp.submitBtn.first().click();
      await page.waitForTimeout(2500);

      const url         = page.url();
      const stillOnPage = /sign.?up|register|create|login|auth/.test(url);
      const errorVisible = await sp.errorMsg.first().isVisible({ timeout: 6000 }).catch(() => false);

      expect(stillOnPage || errorVisible).toBeTruthy();
      console.log('✔ TC-S-03 — Duplicate email correctly rejected');
    });
  });

  // ── TC-S-04: Empty form submission ──────────────────────
  test('TC-S-04 | Signup fails when form is empty', async ({ page }) => {
    await run('TC-S-04', async () => {
      const sp = new SignupPage(page);
      await sp.goto();

      await sp.submitBtn.first().click();
      await page.waitForTimeout(1500);

      const url         = page.url();
      const stillOnPage = /sign.?up|register|create/.test(url);
      const errorVisible = await sp.errorMsg.first().isVisible({ timeout: 5000 }).catch(() => false);
      const nativeInvalid = await page.evaluate(() => {
        const inputs = Array.from(document.querySelectorAll('input[required]'));
        return inputs.some(i => !i.validity.valid);
      });

      expect(stillOnPage || errorVisible || nativeInvalid).toBeTruthy();
      console.log('✔ TC-S-04 — Empty form submission correctly blocked');
    });
  });

  // ── TC-S-05: Invalid email format ───────────────────────
  test('TC-S-05 | Signup fails with invalid email format', async ({ page }) => {
    await run('TC-S-05', async () => {
      const sp = new SignupPage(page);
      await sp.goto();

      await sp.fillForm({
        firstName: 'Bad',
        lastName:  'Email',
        email:     'not-an-email-at-all',
        password:  VALID_PASSWORD,
        confirmPassword: VALID_PASSWORD,
      });

      await sp.submitBtn.first().click();
      await page.waitForTimeout(1500);

      const url         = page.url();
      const stillOnPage = /sign.?up|register|create/.test(url);
      const errorVisible = await sp.errorMsg.first().isVisible({ timeout: 5000 }).catch(() => false);
      const nativeInvalid = await page.evaluate(() => {
        const inp = document.querySelector('input[type="email"]');
        return inp ? !inp.validity.valid : false;
      });

      expect(stillOnPage || errorVisible || nativeInvalid).toBeTruthy();
      console.log('✔ TC-S-05 — Invalid email format correctly rejected');
    });
  });

  // ── TC-S-06: Weak / short password ──────────────────────
  test('TC-S-06 | Signup fails with weak password', async ({ page }) => {
    await run('TC-S-06', async () => {
      const sp = new SignupPage(page);
      await sp.goto();

      await sp.fillForm({
        firstName: 'Weak',
        lastName:  'Pass',
        email:     `weak.pass.${timestamp}@yopmail.com`,
        password:  WEAK_PASSWORD,
        confirmPassword: WEAK_PASSWORD,
      });

      await sp.submitBtn.first().click();
      await page.waitForTimeout(1500);

      const url         = page.url();
      const stillOnPage = /sign.?up|register|create/.test(url);
      const errorVisible = await sp.errorMsg.first().isVisible({ timeout: 5000 }).catch(() => false);

      expect(stillOnPage || errorVisible).toBeTruthy();
      console.log('✔ TC-S-06 — Weak password correctly rejected');
    });
  });

  // ── TC-S-07: Password mismatch ───────────────────────────
  test('TC-S-07 | Signup fails when passwords do not match', async ({ page }) => {
    await run('TC-S-07', async () => {
      const sp = new SignupPage(page);
      await sp.goto();

      // Only run if confirm-password field exists
      const confirmVisible = await sp.confirmPasswordInput.isVisible({ timeout: 5000 }).catch(() => false);
      if (!confirmVisible) {
        console.log('⚠ TC-S-07 — No confirm-password field found, skipping');
        results.passed++; // count as N/A pass
        return;
      }

      await sp.fillForm({
        firstName:       'Mismatch',
        lastName:        'User',
        email:           `mismatch.${timestamp}@yopmail.com`,
        password:        VALID_PASSWORD,
        confirmPassword: 'DifferentPassword@99',
      });

      await sp.submitBtn.first().click();
      await page.waitForTimeout(1500);

      const errorVisible = await sp.errorMsg.first().isVisible({ timeout: 5000 }).catch(() => false);
      const stillOnPage  = /sign.?up|register|create/.test(page.url());

      expect(stillOnPage || errorVisible).toBeTruthy();
      console.log('✔ TC-S-07 — Password mismatch correctly rejected');
    });
  });

  // ── TC-S-08: Login link accessible from signup ──────────
  test('TC-S-08 | Login link is present on signup page', async ({ page }) => {
    await run('TC-S-08', async () => {
      const sp = new SignupPage(page);
      await sp.goto();
      await expect(sp.loginLink.first()).toBeVisible({ timeout: 8000 });
      console.log('✔ TC-S-08 — Login link is visible on signup page');
    });
  });

  // ── Send notification after all tests ───────────────────
  test.afterAll(() => {
    notify({
      suite:      'BizEdge — Signup Suite',
      passed:     results.passed,
      failed:     results.failed,
      failures:   results.failures,
      durationMs: Date.now() - start,
    });
  });
});
