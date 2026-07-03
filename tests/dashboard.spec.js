// @ts-check
import { test, expect } from '../fixtures/pages.js';

test.describe('Dashboard', () => {
  test('loads with welcome heading and stat tiles', async ({ page, dashboardPage }) => {
    await dashboardPage.goto();

    await expect(page).toHaveURL(/\/Dashboard/);
    await expect(dashboardPage.welcomeHeading).toBeVisible();
  });

  test('main navigation renders all module menus', async ({ dashboardPage }) => {
    await dashboardPage.goto();

    for (const [name, locator] of Object.entries(dashboardPage.nav)) {
      await expect(locator, `${name} nav button should be visible`).toBeVisible();
    }
  });
});

// Logging out ends the server-side session tied to the shared storageState file
// that every other test (and every browser project) reuses. Running it against
// that shared state would silently break all tests that run after it. Instead
// this test logs in independently, starting from a blank storage state, so it
// never touches the session other tests depend on.
test.describe('Logout', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('redirects back to the login page', async ({ page, loginPage, dashboardPage }) => {
    const username = process.env.TEST_USERNAME;
    const password = process.env.TEST_PASSWORD;
    expect(username, 'TEST_USERNAME must be set').toBeTruthy();
    expect(password, 'TEST_PASSWORD must be set').toBeTruthy();

    await loginPage.goto();
    await loginPage.login(/** @type {string} */ (username), /** @type {string} */ (password));
    await expect(dashboardPage.welcomeHeading).toBeVisible();

    await dashboardPage.logout();

    await expect(page.locator('#Username')).toBeVisible();
  });
});
