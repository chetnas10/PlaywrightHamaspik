# PlaywrightHamaspik

Playwright end-to-end test suite for [test-hamaspikbillingmgr.azurewebsites.net](https://test-hamaspikbillingmgr.azurewebsites.net/).

## Setup

```
npm install
npx playwright install --with-deps
copy .env.example .env   # then fill in TEST_USERNAME / TEST_PASSWORD
```

## Running tests

```
npm test                 # all browsers, headless
npm run test:chromium    # chromium only (fastest)
npm run test:headed      # watch the browser
npm run test:ui          # Playwright UI mode
npm run report           # open the last HTML report
```

## Recording new flows

```
npm run codegen
```

Opens a real browser against the app and records your clicks as Playwright code.
Paste the output into a new spec (or send it over) and it can be refactored into
the page-object structure below.

## Structure

- `pages/` — Page Object Model classes (one per app page/section).
- `fixtures/pages.js` — wires page objects into Playwright's `test` via custom fixtures.
- `tests/auth.setup.js` — logs in once and saves the session to `playwright/.auth/user.json`,
  reused by every other test/browser project (see "Shared test account" below).
- `tests/*.spec.js` — the actual test specs.

## Shared test account — read before adding tests

This suite runs against **one shared login**, and the app has two behaviors that
matter for how tests are written:

1. **Single/contended sessions** — logging in from multiple places at once causes
   collisions. Tests run serially (`workers: 1`, `fullyParallel: false` in
   `playwright.config.js`) — don't change this without a dedicated per-worker account.
2. **Brute-force lockout blocks the whole domain** — enough failed login attempts
   locks the account out for up to an hour, and the lockout screen appears for
   *all* requests (not just login), breaking unrelated tests too. Because of this,
   there's intentionally **no automated "invalid credentials" test** in this repo.
   If you want one, use a separate throwaway account so a lockout doesn't take out
   the rest of the suite.
3. **Logging out ends the shared session.** Any test that logs out must not use the
   suite-wide `storageState` (see `tests/dashboard.spec.js`'s `Logout` block for the
   pattern: override `storageState` to blank and log in independently first).

## CI

`.github/workflows/playwright.yml` runs the suite on push/PR to `main`/`master`.
Set these repository secrets:

- `BASE_URL`
- `TEST_USERNAME`
- `TEST_PASSWORD`

The HTML report is uploaded as a build artifact on every run.
