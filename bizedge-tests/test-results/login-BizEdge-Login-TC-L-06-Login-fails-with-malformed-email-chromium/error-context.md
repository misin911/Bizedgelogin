# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: login.spec.js >> BizEdge Login >> TC-L-06 | Login fails with malformed email
- Location: tests\login.spec.js:126:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /log\s*in|sign\s*in|continue/i })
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
    23 × waiting for element to be visible, enabled and stable
       - element is not enabled
     - retrying click action
       - waiting 500ms

```

# Test source

```ts
  1   | // tests/helpers/authPages.js
  2   | // Page-Object helpers for Login and Signup flows on BizEdge
  3   | 
  4   | class LoginPage {
  5   |   constructor(page) {
  6   |     this.page = page;
  7   | 
  8   |     // ── Selectors (resilient: prefer label > placeholder > role > css) ──────
  9   |     this.emailInput = page
  10  |       .getByRole('textbox', { name: /email/i })
  11  |       .or(page.locator('input[type="email"]'))
  12  |       .or(page.locator('input[name="email"]'));
  13  | 
  14  |     this.passwordInput = page
  15  |       .getByRole('textbox', { name: /password/i })
  16  |       .or(page.locator('input[type="password"]'))
  17  |       .or(page.locator('input[name="password"]'));
  18  | 
  19  |     this.submitBtn = page
  20  |       .getByRole('button', { name: /log\s*in|sign\s*in|continue/i });
  21  | 
  22  |     this.errorMsg = page.locator(
  23  |       '[class*="error"], [class*="alert"], [role="alert"], [data-testid*="error"]'
  24  |     );
  25  | 
  26  |     this.forgotPasswordLink = page.getByRole('link', { name: /forgot/i });
  27  |     this.signupLink         = page.getByRole('link', { name: /sign\s*up|register|create/i });
  28  |   }
  29  | 
  30  |   async goto() {
  31  |     await this.page.goto('/');
  32  |     // Some SPAs redirect /  →  /login, wait for either
  33  |     await this.page.waitForURL(/login|signin|auth/, { timeout: 10_000 }).catch(() => {});
  34  |   }
  35  | 
  36  |   async login(email, password) {
  37  |     await this.emailInput.fill(email);
  38  |     await this.passwordInput.fill(password);
> 39  |     await this.submitBtn.click();
      |                          ^ Error: locator.click: Test timeout of 30000ms exceeded.
  40  |   }
  41  | }
  42  | 
  43  | class SignupPage {
  44  |   constructor(page) {
  45  |     this.page = page;
  46  | 
  47  |     this.firstNameInput = page
  48  |       .getByRole('textbox', { name: /first\s*name/i })
  49  |       .or(page.locator('input[name="firstName"], input[name="first_name"]'));
  50  | 
  51  |     this.lastNameInput = page
  52  |       .getByRole('textbox', { name: /last\s*name/i })
  53  |       .or(page.locator('input[name="lastName"], input[name="last_name"]'));
  54  | 
  55  |     this.emailInput = page
  56  |       .getByRole('textbox', { name: /email/i })
  57  |       .or(page.locator('input[type="email"]'));
  58  | 
  59  |     this.passwordInput = page
  60  |       .locator('input[type="password"]')
  61  |       .first();
  62  | 
  63  |     this.confirmPasswordInput = page
  64  |       .locator('input[type="password"]')
  65  |       .nth(1);
  66  | 
  67  |     this.companyInput = page
  68  |       .getByRole('textbox', { name: /company|organisation|organization/i })
  69  |       .or(page.locator('input[name="company"], input[name="companyName"]'));
  70  | 
  71  |     this.submitBtn = page
  72  |       .getByRole('button', { name: /sign\s*up|register|create\s*account|get\s*started/i });
  73  | 
  74  |     this.errorMsg = page.locator(
  75  |       '[class*="error"], [class*="alert"], [role="alert"], [data-testid*="error"]'
  76  |     );
  77  | 
  78  |     this.loginLink = page.getByRole('link', { name: /log\s*in|sign\s*in/i });
  79  |   }
  80  | 
  81  |   async goto() {
  82  |     await this.page.goto('/');
  83  |     await this.page.waitForURL(/login|signin|auth/, { timeout: 10_000 }).catch(() => {});
  84  |     // Navigate from login page to signup
  85  |     const signupLink = this.page
  86  |       .getByRole('link', { name: /sign\s*up|register|create/i })
  87  |       .or(this.page.getByRole('button', { name: /sign\s*up|register|create/i }));
  88  |     await signupLink.click();
  89  |     await this.page.waitForURL(/sign.?up|register|create/, { timeout: 10_000 }).catch(() => {});
  90  |   }
  91  | 
  92  |   /** Fill all visible fields — skips a field silently if not present in DOM */
  93  |   async fillForm({ firstName, lastName, email, password, confirmPassword, company }) {
  94  |     const tryFill = async (locator, value) => {
  95  |       if (!value) return;
  96  |       try {
  97  |         if (await locator.first().isVisible({ timeout: 2000 })) {
  98  |           await locator.first().fill(value);
  99  |         }
  100 |       } catch (_) { /* field not on this page variant */ }
  101 |     };
  102 | 
  103 |     await tryFill(this.firstNameInput,       firstName);
  104 |     await tryFill(this.lastNameInput,        lastName);
  105 |     await tryFill(this.emailInput,           email);
  106 |     await tryFill(this.passwordInput,        password);
  107 |     await tryFill(this.confirmPasswordInput, confirmPassword);
  108 |     await tryFill(this.companyInput,         company);
  109 |   }
  110 | }
  111 | 
  112 | module.exports = { LoginPage, SignupPage };
  113 | 
```