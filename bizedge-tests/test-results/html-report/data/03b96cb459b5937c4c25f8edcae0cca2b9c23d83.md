# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: login.spec.js >> BizEdge Login >> TC-L-04 | Login fails with empty email
- Location: tests\login.spec.js:86:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /log\s*in|sign\s*in|continue/i }).first()
    - locator resolved to <button disabled type="submit" class="space-x-2 inline-flex items-center justify-center whitespace-nowrap rounded-[8px] font-semibold ring-offset-background transition-all duration-200 outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 active:outline-none disabled:cursor-not-allowed bg-bizedge-black-grey text-bizedge-black-darker border-0 cursor-not-allowed h-[48px] px-[20px] text-sm w-full">…</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
      - waiting 100ms
    28 × waiting for element to be visible, enabled and stable
       - element is not enabled
     - retrying click action
       - waiting 500ms

```

# Test source

```ts
  1   | // tests/login.spec.js
  2   | // ─────────────────────────────────────────────────────────
  3   | // BizEdge — Login Test Suite
  4   | // ─────────────────────────────────────────────────────────
  5   | const { test, expect } = require('@playwright/test');
  6   | const { LoginPage }    = require('./helpers/authPages');
  7   | const { notify }       = require('./helpers/notifier');
  8   | 
  9   | const VALID_EMAIL    = 'dograbribreiro-6118@yopmail.com';
  10  | const VALID_PASSWORD = 'Kels123456@';
  11  | 
  12  | // ── Shared state for the end-of-suite notification ───────
  13  | const results = { passed: 0, failed: 0, failures: [] };
  14  | const start   = Date.now();
  15  | 
  16  | // ─────────────────────────────────────────────────────────
  17  | test.describe('BizEdge Login', () => {
  18  | 
  19  |   // Helper to track pass/fail without extra boilerplate
  20  |   async function run(testName, fn) {
  21  |     try {
  22  |       await fn();
  23  |       results.passed++;
  24  |     } catch (err) {
  25  |       results.failed++;
  26  |       results.failures.push(`${testName}: ${err.message.split('\n')[0]}`);
  27  |       throw err;
  28  |     }
  29  |   }
  30  | 
  31  |   // ── TC-L-01: Page loads and shows login form ────────────
  32  |   test('TC-L-01 | Login page loads correctly', async ({ page }) => {
  33  |     await run('TC-L-01', async () => {
  34  |       const lp = new LoginPage(page);
  35  |       await lp.goto();
  36  | 
  37  |       await expect(lp.emailInput.first()).toBeVisible();
  38  |       await expect(lp.passwordInput.first()).toBeVisible();
  39  |       await expect(lp.submitBtn.first()).toBeVisible();
  40  | 
  41  |       console.log('✔ TC-L-01 — Login form elements are visible');
  42  |     });
  43  |   });
  44  | 
  45  |   // ── TC-L-02: Valid credentials → successful login ───────
  46  |   test('TC-L-02 | Successful login with valid credentials', async ({ page }) => {
  47  |     await run('TC-L-02', async () => {
  48  |       const lp = new LoginPage(page);
  49  |       await lp.goto();
  50  |       await lp.login(VALID_EMAIL, VALID_PASSWORD);
  51  | 
  52  |       // After login, URL should no longer be the auth page
  53  |       await expect(page).not.toHaveURL(/login|signin/, { timeout: 15_000 });
  54  | 
  55  |       // At least one of these dashboard indicators should appear
  56  |       const dashboardIndicator = page.locator(
  57  |         '[class*="dashboard"], [class*="home"], nav, [data-testid*="dashboard"]'
  58  |       ).first();
  59  |       await expect(dashboardIndicator).toBeVisible({ timeout: 15_000 });
  60  | 
  61  |       console.log('✔ TC-L-02 — Logged in successfully, redirected to dashboard');
  62  |     });
  63  |   });
  64  | 
  65  |   // ── TC-L-03: Wrong password → error message shown ───────
  66  |   test('TC-L-03 | Login fails with wrong password', async ({ page }) => {
  67  |     await run('TC-L-03', async () => {
  68  |       const lp = new LoginPage(page);
  69  |       await lp.goto();
  70  |       await lp.login(VALID_EMAIL, 'WrongPassword999!');
  71  | 
  72  |       // Should stay on auth page
  73  |       await page.waitForTimeout(2000);
  74  |       const url = page.url();
  75  |       const stillOnAuth = /login|signin|auth/.test(url);
  76  | 
  77  |       // Either URL stayed or an error is shown
  78  |       const errorVisible = await lp.errorMsg.first().isVisible({ timeout: 5000 }).catch(() => false);
  79  |       expect(stillOnAuth || errorVisible).toBeTruthy();
  80  | 
  81  |       console.log('✔ TC-L-03 — Wrong password correctly rejected');
  82  |     });
  83  |   });
  84  | 
  85  |   // ── TC-L-04: Empty email → validation error ─────────────
  86  |   test('TC-L-04 | Login fails with empty email', async ({ page }) => {
  87  |     await run('TC-L-04', async () => {
  88  |       const lp = new LoginPage(page);
  89  |       await lp.goto();
  90  |       await lp.passwordInput.first().fill(VALID_PASSWORD);
> 91  |       await lp.submitBtn.first().click();
      |                                  ^ Error: locator.click: Test timeout of 30000ms exceeded.
  92  |       await page.waitForTimeout(1500);
  93  | 
  94  |       const url          = page.url();
  95  |       const stillOnAuth  = /login|signin|auth/.test(url);
  96  |       const errorVisible = await lp.errorMsg.first().isVisible({ timeout: 5000 }).catch(() => false);
  97  |       const nativeValid  = await page.evaluate(() => {
  98  |         const inp = document.querySelector('input[type="email"]');
  99  |         return inp ? !inp.validity.valid : false;
  100 |       });
  101 | 
  102 |       expect(stillOnAuth || errorVisible || nativeValid).toBeTruthy();
  103 |       console.log('✔ TC-L-04 — Empty email correctly blocked');
  104 |     });
  105 |   });
  106 | 
  107 |   // ── TC-L-05: Empty password → validation error ──────────
  108 |   test('TC-L-05 | Login fails with empty password', async ({ page }) => {
  109 |     await run('TC-L-05', async () => {
  110 |       const lp = new LoginPage(page);
  111 |       await lp.goto();
  112 |       await lp.emailInput.first().fill(VALID_EMAIL);
  113 |       await lp.submitBtn.first().click();
  114 |       await page.waitForTimeout(1500);
  115 | 
  116 |       const url          = page.url();
  117 |       const stillOnAuth  = /login|signin|auth/.test(url);
  118 |       const errorVisible = await lp.errorMsg.first().isVisible({ timeout: 5000 }).catch(() => false);
  119 | 
  120 |       expect(stillOnAuth || errorVisible).toBeTruthy();
  121 |       console.log('✔ TC-L-05 — Empty password correctly blocked');
  122 |     });
  123 |   });
  124 | 
  125 |   // ── TC-L-06: Invalid email format → validation ──────────
  126 |   test('TC-L-06 | Login fails with malformed email', async ({ page }) => {
  127 |     await run('TC-L-06', async () => {
  128 |       const lp = new LoginPage(page);
  129 |       await lp.goto();
  130 |       await lp.login('not-an-email', VALID_PASSWORD);
  131 |       await page.waitForTimeout(1500);
  132 | 
  133 |       const url          = page.url();
  134 |       const stillOnAuth  = /login|signin|auth/.test(url);
  135 |       const errorVisible = await lp.errorMsg.first().isVisible({ timeout: 5000 }).catch(() => false);
  136 |       const nativeValid  = await page.evaluate(() => {
  137 |         const inp = document.querySelector('input[type="email"]');
  138 |         return inp ? !inp.validity.valid : false;
  139 |       });
  140 | 
  141 |       expect(stillOnAuth || errorVisible || nativeValid).toBeTruthy();
  142 |       console.log('✔ TC-L-06 — Malformed email correctly rejected');
  143 |     });
  144 |   });
  145 | 
  146 |   // ── TC-L-07: Signup link is accessible from login ───────
  147 |   test('TC-L-07 | Sign-up link is present on login page', async ({ page }) => {
  148 |     await run('TC-L-07', async () => {
  149 |       const lp = new LoginPage(page);
  150 |       await lp.goto();
  151 |       await expect(lp.signupLink.first()).toBeVisible();
  152 |       console.log('✔ TC-L-07 — Sign-up link visible on login page');
  153 |     });
  154 |   });
  155 | 
  156 |   // ── TC-L-08: Forgot password link present ───────────────
  157 |   test('TC-L-08 | Forgot password link is present', async ({ page }) => {
  158 |     await run('TC-L-08', async () => {
  159 |       const lp = new LoginPage(page);
  160 |       await lp.goto();
  161 |       const visible = await lp.forgotPasswordLink.first().isVisible({ timeout: 5000 }).catch(() => false);
  162 |       expect(visible).toBeTruthy();
  163 |       console.log('✔ TC-L-08 — Forgot password link is present');
  164 |     });
  165 |   });
  166 | 
  167 |   // ── Send notification after all tests ───────────────────
  168 |   test.afterAll(() => {
  169 |     notify({
  170 |       suite:      'BizEdge — Login Suite',
  171 |       passed:     results.passed,
  172 |       failed:     results.failed,
  173 |       failures:   results.failures,
  174 |       durationMs: Date.now() - start,
  175 |     });
  176 |   });
  177 | });
  178 | 
```