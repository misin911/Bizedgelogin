// tests/login.spec.js
// ─────────────────────────────────────────────────────────
// BizEdge — Login Test Suite
// ─────────────────────────────────────────────────────────
const { test, expect } = require('@playwright/test');
const { LoginPage }    = require('./helpers/authPages');
const { notify }       = require('./helpers/notifier');

const VALID_EMAIL    = 'dograbribreiro-6118@yopmail.com';
const VALID_PASSWORD = 'Kels123456@';

// ── Shared state for the end-of-suite notification ───────
const results = { passed: 0, failed: 0, failures: [] };
const start   = Date.now();

// ─────────────────────────────────────────────────────────
test.describe('BizEdge Login', () => {

  // Helper to track pass/fail without extra boilerplate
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

  // ── TC-L-01: Page loads and shows login form ────────────
  test('TC-L-01 | Login page loads correctly', async ({ page }) => {
    await run('TC-L-01', async () => {
      const lp = new LoginPage(page);
      await lp.goto();

      await expect(lp.emailInput.first()).toBeVisible();
      await expect(lp.passwordInput.first()).toBeVisible();
      await expect(lp.submitBtn.first()).toBeVisible();

      console.log('✔ TC-L-01 — Login form elements are visible');
    });
  });

  // ── TC-L-02: Valid credentials → successful login ───────
  test('TC-L-02 | Successful login with valid credentials', async ({ page }) => {
    await run('TC-L-02', async () => {
      const lp = new LoginPage(page);
      await lp.goto();
      await lp.login(VALID_EMAIL, VALID_PASSWORD);

      // After login, URL should no longer be the auth page
      await expect(page).not.toHaveURL(/login|signin/, { timeout: 15_000 });

      // At least one of these dashboard indicators should appear
      const dashboardIndicator = page.locator(
        '[class*="dashboard"], [class*="home"], nav, [data-testid*="dashboard"]'
      ).first();
      await expect(dashboardIndicator).toBeVisible({ timeout: 15_000 });

      console.log('✔ TC-L-02 — Logged in successfully, redirected to dashboard');
    });
  });

  // ── TC-L-03: Wrong password → error message shown ───────
  test('TC-L-03 | Login fails with wrong password', async ({ page }) => {
    await run('TC-L-03', async () => {
      const lp = new LoginPage(page);
      await lp.goto();
      await lp.login(VALID_EMAIL, 'WrongPassword999!');

      // Should stay on auth page
      await page.waitForTimeout(2000);
      const url = page.url();
      const stillOnAuth = /login|signin|auth/.test(url);

      // Either URL stayed or an error is shown
      const errorVisible = await lp.errorMsg.first().isVisible({ timeout: 5000 }).catch(() => false);
      expect(stillOnAuth || errorVisible).toBeTruthy();

      console.log('✔ TC-L-03 — Wrong password correctly rejected');
    });
  });

  // ── TC-L-04: Empty email → validation error ─────────────
  test('TC-L-04 | Login fails with empty email', async ({ page }) => {
    await run('TC-L-04', async () => {
      const lp = new LoginPage(page);
      await lp.goto();
      await lp.passwordInput.first().fill(VALID_PASSWORD);
      await lp.submitBtn.first().click();
      await page.waitForTimeout(1500);

      const url          = page.url();
      const stillOnAuth  = /login|signin|auth/.test(url);
      const errorVisible = await lp.errorMsg.first().isVisible({ timeout: 5000 }).catch(() => false);
      const nativeValid  = await page.evaluate(() => {
        const inp = document.querySelector('input[type="email"]');
        return inp ? !inp.validity.valid : false;
      });

      expect(stillOnAuth || errorVisible || nativeValid).toBeTruthy();
      console.log('✔ TC-L-04 — Empty email correctly blocked');
    });
  });

  // ── TC-L-05: Empty password → validation error ──────────
  test('TC-L-05 | Login fails with empty password', async ({ page }) => {
    await run('TC-L-05', async () => {
      const lp = new LoginPage(page);
      await lp.goto();
      await lp.emailInput.first().fill(VALID_EMAIL);
      await lp.submitBtn.first().click();
      await page.waitForTimeout(1500);

      const url          = page.url();
      const stillOnAuth  = /login|signin|auth/.test(url);
      const errorVisible = await lp.errorMsg.first().isVisible({ timeout: 5000 }).catch(() => false);

      expect(stillOnAuth || errorVisible).toBeTruthy();
      console.log('✔ TC-L-05 — Empty password correctly blocked');
    });
  });

  // ── TC-L-06: Invalid email format → validation ──────────
  test('TC-L-06 | Login fails with malformed email', async ({ page }) => {
    await run('TC-L-06', async () => {
      const lp = new LoginPage(page);
      await lp.goto();
      await lp.login('not-an-email', VALID_PASSWORD);
      await page.waitForTimeout(1500);

      const url          = page.url();
      const stillOnAuth  = /login|signin|auth/.test(url);
      const errorVisible = await lp.errorMsg.first().isVisible({ timeout: 5000 }).catch(() => false);
      const nativeValid  = await page.evaluate(() => {
        const inp = document.querySelector('input[type="email"]');
        return inp ? !inp.validity.valid : false;
      });

      expect(stillOnAuth || errorVisible || nativeValid).toBeTruthy();
      console.log('✔ TC-L-06 — Malformed email correctly rejected');
    });
  });

  // ── TC-L-07: Signup link is accessible from login ───────
  test('TC-L-07 | Sign-up link is present on login page', async ({ page }) => {
    await run('TC-L-07', async () => {
      const lp = new LoginPage(page);
      await lp.goto();
      await expect(lp.signupLink.first()).toBeVisible();
      console.log('✔ TC-L-07 — Sign-up link visible on login page');
    });
  });

  // ── TC-L-08: Forgot password link present ───────────────
  test('TC-L-08 | Forgot password link is present', async ({ page }) => {
    await run('TC-L-08', async () => {
      const lp = new LoginPage(page);
      await lp.goto();
      const visible = await lp.forgotPasswordLink.first().isVisible({ timeout: 5000 }).catch(() => false);
      expect(visible).toBeTruthy();
      console.log('✔ TC-L-08 — Forgot password link is present');
    });
  });

  // ── Send notification after all tests ───────────────────
  test.afterAll(() => {
    notify({
      suite:      'BizEdge — Login Suite',
      passed:     results.passed,
      failed:     results.failed,
      failures:   results.failures,
      durationMs: Date.now() - start,
    });
  });
});
