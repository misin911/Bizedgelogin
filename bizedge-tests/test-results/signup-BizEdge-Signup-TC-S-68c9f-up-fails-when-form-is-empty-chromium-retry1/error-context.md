# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: signup.spec.js >> BizEdge Signup >> TC-S-04 | Signup fails when form is empty
- Location: tests\signup.spec.js:109:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /sign\s*up|register|create\s*account|get\s*started/i }).first()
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
    24 × waiting for element to be visible, enabled and stable
       - element is not enabled
     - retrying click action
       - waiting 500ms

```

# Test source

```ts
  14  | 
  15  | // ── Shared state for the end-of-suite notification ────────
  16  | const results = { passed: 0, failed: 0, failures: [] };
  17  | const start   = Date.now();
  18  | 
  19  | // ─────────────────────────────────────────────────────────
  20  | test.describe('BizEdge Signup', () => {
  21  | 
  22  |   async function run(testName, fn) {
  23  |     try {
  24  |       await fn();
  25  |       results.passed++;
  26  |     } catch (err) {
  27  |       results.failed++;
  28  |       results.failures.push(`${testName}: ${err.message.split('\n')[0]}`);
  29  |       throw err;
  30  |     }
  31  |   }
  32  | 
  33  |   // ── TC-S-01: Signup page loads with expected fields ─────
  34  |   test('TC-S-01 | Signup page loads correctly', async ({ page }) => {
  35  |     await run('TC-S-01', async () => {
  36  |       const sp = new SignupPage(page);
  37  |       await sp.goto();
  38  | 
  39  |       // At minimum we need an email and a password field
  40  |       await expect(sp.emailInput.first()).toBeVisible({ timeout: 10_000 });
  41  |       await expect(sp.passwordInput.first()).toBeVisible({ timeout: 10_000 });
  42  |       await expect(sp.submitBtn.first()).toBeVisible({ timeout: 10_000 });
  43  | 
  44  |       console.log('✔ TC-S-01 — Signup form elements are visible');
  45  |     });
  46  |   });
  47  | 
  48  |   // ── TC-S-02: Successful signup with valid new data ───────
  49  |   test('TC-S-02 | Successful signup with valid details', async ({ page }) => {
  50  |     await run('TC-S-02', async () => {
  51  |       const sp = new SignupPage(page);
  52  |       await sp.goto();
  53  | 
  54  |       await sp.fillForm({
  55  |         firstName:       'Test',
  56  |         lastName:        'User',
  57  |         email:           TEST_EMAIL,
  58  |         password:        VALID_PASSWORD,
  59  |         confirmPassword: VALID_PASSWORD,
  60  |         company:         'BizEdge QA Corp',
  61  |       });
  62  | 
  63  |       await sp.submitBtn.first().click();
  64  | 
  65  |       // Expect: redirect away from signup OR a success/verify message
  66  |       await page.waitForTimeout(3000);
  67  |       const url = page.url();
  68  |       const redirectedAway = !/sign.?up|register|create/.test(url);
  69  | 
  70  |       const successMsg = page.locator(
  71  |         '[class*="success"], [class*="verify"], [class*="confirm"], [role="alert"]'
  72  |       ).first();
  73  |       const successVisible = await successMsg.isVisible({ timeout: 5000 }).catch(() => false);
  74  | 
  75  |       expect(redirectedAway || successVisible).toBeTruthy();
  76  |       console.log(`✔ TC-S-02 — Signup succeeded for ${TEST_EMAIL}`);
  77  |     });
  78  |   });
  79  | 
  80  |   // ── TC-S-03: Duplicate email → error ────────────────────
  81  |   test('TC-S-03 | Signup fails with already-registered email', async ({ page }) => {
  82  |     await run('TC-S-03', async () => {
  83  |       const sp = new SignupPage(page);
  84  |       await sp.goto();
  85  | 
  86  |       // Use the known existing account email
  87  |       await sp.fillForm({
  88  |         firstName:       'Existing',
  89  |         lastName:        'User',
  90  |         email:           'dograbribreiro-6118@yopmail.com',
  91  |         password:        VALID_PASSWORD,
  92  |         confirmPassword: VALID_PASSWORD,
  93  |         company:         'Duplicate Corp',
  94  |       });
  95  | 
  96  |       await sp.submitBtn.first().click();
  97  |       await page.waitForTimeout(2500);
  98  | 
  99  |       const url         = page.url();
  100 |       const stillOnPage = /sign.?up|register|create|login|auth/.test(url);
  101 |       const errorVisible = await sp.errorMsg.first().isVisible({ timeout: 6000 }).catch(() => false);
  102 | 
  103 |       expect(stillOnPage || errorVisible).toBeTruthy();
  104 |       console.log('✔ TC-S-03 — Duplicate email correctly rejected');
  105 |     });
  106 |   });
  107 | 
  108 |   // ── TC-S-04: Empty form submission ──────────────────────
  109 |   test('TC-S-04 | Signup fails when form is empty', async ({ page }) => {
  110 |     await run('TC-S-04', async () => {
  111 |       const sp = new SignupPage(page);
  112 |       await sp.goto();
  113 | 
> 114 |       await sp.submitBtn.first().click();
      |                                  ^ Error: locator.click: Test timeout of 30000ms exceeded.
  115 |       await page.waitForTimeout(1500);
  116 | 
  117 |       const url         = page.url();
  118 |       const stillOnPage = /sign.?up|register|create/.test(url);
  119 |       const errorVisible = await sp.errorMsg.first().isVisible({ timeout: 5000 }).catch(() => false);
  120 |       const nativeInvalid = await page.evaluate(() => {
  121 |         const inputs = Array.from(document.querySelectorAll('input[required]'));
  122 |         return inputs.some(i => !i.validity.valid);
  123 |       });
  124 | 
  125 |       expect(stillOnPage || errorVisible || nativeInvalid).toBeTruthy();
  126 |       console.log('✔ TC-S-04 — Empty form submission correctly blocked');
  127 |     });
  128 |   });
  129 | 
  130 |   // ── TC-S-05: Invalid email format ───────────────────────
  131 |   test('TC-S-05 | Signup fails with invalid email format', async ({ page }) => {
  132 |     await run('TC-S-05', async () => {
  133 |       const sp = new SignupPage(page);
  134 |       await sp.goto();
  135 | 
  136 |       await sp.fillForm({
  137 |         firstName: 'Bad',
  138 |         lastName:  'Email',
  139 |         email:     'not-an-email-at-all',
  140 |         password:  VALID_PASSWORD,
  141 |         confirmPassword: VALID_PASSWORD,
  142 |       });
  143 | 
  144 |       await sp.submitBtn.first().click();
  145 |       await page.waitForTimeout(1500);
  146 | 
  147 |       const url         = page.url();
  148 |       const stillOnPage = /sign.?up|register|create/.test(url);
  149 |       const errorVisible = await sp.errorMsg.first().isVisible({ timeout: 5000 }).catch(() => false);
  150 |       const nativeInvalid = await page.evaluate(() => {
  151 |         const inp = document.querySelector('input[type="email"]');
  152 |         return inp ? !inp.validity.valid : false;
  153 |       });
  154 | 
  155 |       expect(stillOnPage || errorVisible || nativeInvalid).toBeTruthy();
  156 |       console.log('✔ TC-S-05 — Invalid email format correctly rejected');
  157 |     });
  158 |   });
  159 | 
  160 |   // ── TC-S-06: Weak / short password ──────────────────────
  161 |   test('TC-S-06 | Signup fails with weak password', async ({ page }) => {
  162 |     await run('TC-S-06', async () => {
  163 |       const sp = new SignupPage(page);
  164 |       await sp.goto();
  165 | 
  166 |       await sp.fillForm({
  167 |         firstName: 'Weak',
  168 |         lastName:  'Pass',
  169 |         email:     `weak.pass.${timestamp}@yopmail.com`,
  170 |         password:  WEAK_PASSWORD,
  171 |         confirmPassword: WEAK_PASSWORD,
  172 |       });
  173 | 
  174 |       await sp.submitBtn.first().click();
  175 |       await page.waitForTimeout(1500);
  176 | 
  177 |       const url         = page.url();
  178 |       const stillOnPage = /sign.?up|register|create/.test(url);
  179 |       const errorVisible = await sp.errorMsg.first().isVisible({ timeout: 5000 }).catch(() => false);
  180 | 
  181 |       expect(stillOnPage || errorVisible).toBeTruthy();
  182 |       console.log('✔ TC-S-06 — Weak password correctly rejected');
  183 |     });
  184 |   });
  185 | 
  186 |   // ── TC-S-07: Password mismatch ───────────────────────────
  187 |   test('TC-S-07 | Signup fails when passwords do not match', async ({ page }) => {
  188 |     await run('TC-S-07', async () => {
  189 |       const sp = new SignupPage(page);
  190 |       await sp.goto();
  191 | 
  192 |       // Only run if confirm-password field exists
  193 |       const confirmVisible = await sp.confirmPasswordInput.isVisible({ timeout: 5000 }).catch(() => false);
  194 |       if (!confirmVisible) {
  195 |         console.log('⚠ TC-S-07 — No confirm-password field found, skipping');
  196 |         results.passed++; // count as N/A pass
  197 |         return;
  198 |       }
  199 | 
  200 |       await sp.fillForm({
  201 |         firstName:       'Mismatch',
  202 |         lastName:        'User',
  203 |         email:           `mismatch.${timestamp}@yopmail.com`,
  204 |         password:        VALID_PASSWORD,
  205 |         confirmPassword: 'DifferentPassword@99',
  206 |       });
  207 | 
  208 |       await sp.submitBtn.first().click();
  209 |       await page.waitForTimeout(1500);
  210 | 
  211 |       const errorVisible = await sp.errorMsg.first().isVisible({ timeout: 5000 }).catch(() => false);
  212 |       const stillOnPage  = /sign.?up|register|create/.test(page.url());
  213 | 
  214 |       expect(stillOnPage || errorVisible).toBeTruthy();
```