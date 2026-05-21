# BizEdge Playwright Test Suite

E2E tests for **https://apps.bizedgeapp.com** — Login & Signup flows.

---

## 📁 Project Structure

```
bizedge-tests/
├── playwright.config.js          # Playwright configuration
├── package.json
├── tests/
│   ├── login.spec.js             # 8 login test cases
│   ├── signup.spec.js            # 8 signup test cases
│   └── helpers/
│       ├── authPages.js          # Page-Object Models (LoginPage, SignupPage)
│       └── notifier.js           # Console notification (email hook ready)
└── test-results/                 # Auto-generated: JSON + HTML reports
```

---

## 🚀 Setup

### 1. Install dependencies

```bash
cd bizedge-tests
npm install
npx playwright install chromium
```

### 2. Run all tests

```bash
npm test
```

### 3. Run individual suites

```bash
npm run test:login     # Login tests only
npm run test:signup    # Signup tests only
```

---

## 🧪 Test Cases

### Login Suite (`login.spec.js`)

| ID       | Description                                 | Expected Result                  |
|----------|---------------------------------------------|----------------------------------|
| TC-L-01  | Login page loads correctly                  | All form fields visible          |
| TC-L-02  | Valid credentials → login                   | Redirected to dashboard          |
| TC-L-03  | Wrong password                              | Error shown / stays on login     |
| TC-L-04  | Empty email field                           | Validation error                 |
| TC-L-05  | Empty password field                        | Validation error                 |
| TC-L-06  | Malformed email format                      | Validation error                 |
| TC-L-07  | Sign-up link present on login page          | Link is visible                  |
| TC-L-08  | Forgot password link present                | Link is visible                  |

### Signup Suite (`signup.spec.js`)

| ID       | Description                                 | Expected Result                  |
|----------|---------------------------------------------|----------------------------------|
| TC-S-01  | Signup page loads correctly                 | All form fields visible          |
| TC-S-02  | Valid new user signup                       | Redirect / success message       |
| TC-S-03  | Duplicate (existing) email                  | Error shown                      |
| TC-S-04  | Empty form submission                       | Validation errors shown          |
| TC-S-05  | Invalid email format                        | Validation error                 |
| TC-S-06  | Weak / short password                       | Password strength error          |
| TC-S-07  | Password & confirm mismatch                 | Mismatch error (if field exists) |
| TC-S-08  | Login link present on signup page           | Link is visible                  |

---

## 🔔 Notifications

After each suite runs, a formatted summary is printed to the console:

```
────────────────────────────────────────────────────────────
  🔔  BIZEDGE TEST NOTIFICATION
────────────────────────────────────────────────────────────
  Suite    : BizEdge — Login Suite
  Status   : ✅ ALL PASSED
  Passed   : 8
  Failed   : 0
  Duration : 24.31s
  Time     : 2024-05-14T10:00:00.000Z
────────────────────────────────────────────────────────────
```

### Upgrading to email notifications

Open `tests/helpers/notifier.js` and uncomment the **nodemailer block** at the bottom.
Install nodemailer:

```bash
npm install nodemailer
```

Configure your SMTP credentials in the transporter, and you're done.

---

## ⚙️ Configuration

| Setting             | Value                          | Where to change          |
|---------------------|--------------------------------|--------------------------|
| Base URL            | `https://apps.bizedgeapp.com`  | `playwright.config.js`   |
| Browser mode        | Headed (visible)               | `playwright.config.js`   |
| Test credentials    | See `login.spec.js`            | `VALID_EMAIL / PASSWORD` |
| Signup test email   | Auto-generated with timestamp  | `signup.spec.js`         |
| Screenshots         | On failure only                | `playwright.config.js`   |
| Video               | Retained on failure            | `playwright.config.js`   |
