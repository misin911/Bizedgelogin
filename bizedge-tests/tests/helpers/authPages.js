// tests/helpers/authPages.js
// Page-Object helpers for Login and Signup flows on BizEdge

class LoginPage {
  constructor(page) {
    this.page = page;

    // ── Selectors (resilient: prefer label > placeholder > role > css) ──────
    this.emailInput = page
      .getByRole('textbox', { name: /email/i })
      .or(page.locator('input[type="email"]'))
      .or(page.locator('input[name="email"]'));

    this.passwordInput = page
      .getByRole('textbox', { name: /password/i })
      .or(page.locator('input[type="password"]'))
      .or(page.locator('input[name="password"]'));

    this.submitBtn = page
      .getByRole('button', { name: /log\s*in|sign\s*in|continue/i });

    this.errorMsg = page.locator(
      '[class*="error"], [class*="alert"], [role="alert"], [data-testid*="error"]'
    );

    this.forgotPasswordLink = page.getByRole('link', { name: /forgot/i });
    this.signupLink         = page.getByRole('link', { name: /sign\s*up|register|create/i });
  }

  async goto() {
    await this.page.goto('/');
    // Some SPAs redirect /  →  /login, wait for either
    await this.page.waitForURL(/login|signin|auth/, { timeout: 10_000 }).catch(() => {});
  }

  async login(email, password) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitBtn.click();
  }
}

class SignupPage {
  constructor(page) {
    this.page = page;

    this.firstNameInput = page
      .getByRole('textbox', { name: /first\s*name/i })
      .or(page.locator('input[name="firstName"], input[name="first_name"]'));

    this.lastNameInput = page
      .getByRole('textbox', { name: /last\s*name/i })
      .or(page.locator('input[name="lastName"], input[name="last_name"]'));

    this.emailInput = page
      .getByRole('textbox', { name: /email/i })
      .or(page.locator('input[type="email"]'));

    this.passwordInput = page
      .locator('input[type="password"]')
      .first();

    this.confirmPasswordInput = page
      .locator('input[type="password"]')
      .nth(1);

    this.companyInput = page
      .getByRole('textbox', { name: /company|organisation|organization/i })
      .or(page.locator('input[name="company"], input[name="companyName"]'));

    this.submitBtn = page
      .getByRole('button', { name: /sign\s*up|register|create\s*account|get\s*started/i });

    this.errorMsg = page.locator(
      '[class*="error"], [class*="alert"], [role="alert"], [data-testid*="error"]'
    );

    this.loginLink = page.getByRole('link', { name: /log\s*in|sign\s*in/i });
  }

  async goto() {
    await this.page.goto('/');
    await this.page.waitForURL(/login|signin|auth/, { timeout: 10_000 }).catch(() => {});
    // Navigate from login page to signup
    const signupLink = this.page
      .getByRole('link', { name: /sign\s*up|register|create/i })
      .or(this.page.getByRole('button', { name: /sign\s*up|register|create/i }));
    await signupLink.click();
    await this.page.waitForURL(/sign.?up|register|create/, { timeout: 10_000 }).catch(() => {});
  }

  /** Fill all visible fields — skips a field silently if not present in DOM */
  async fillForm({ firstName, lastName, email, password, confirmPassword, company }) {
    const tryFill = async (locator, value) => {
      if (!value) return;
      try {
        if (await locator.first().isVisible({ timeout: 2000 })) {
          await locator.first().fill(value);
        }
      } catch (_) { /* field not on this page variant */ }
    };

    await tryFill(this.firstNameInput,       firstName);
    await tryFill(this.lastNameInput,        lastName);
    await tryFill(this.emailInput,           email);
    await tryFill(this.passwordInput,        password);
    await tryFill(this.confirmPasswordInput, confirmPassword);
    await tryFill(this.companyInput,         company);
  }
}

module.exports = { LoginPage, SignupPage };
