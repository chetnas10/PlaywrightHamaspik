// @ts-check
import { expect } from '@playwright/test';
import { test as setup } from '../fixtures/pages.js';

const authFile = 'playwright/.auth/user.json';

setup('authenticate', async ({ page, loginPage, dashboardPage }) => {
  const username = process.env.TEST_USERNAME;
  const password = process.env.TEST_PASSWORD;

  if (!username || !password) {
    throw new Error(
      'TEST_USERNAME and TEST_PASSWORD environment variables must be set (see .env.example).'
    );
  }

  await loginPage.goto();
  await loginPage.login(username, password);
  await expect(dashboardPage.welcomeHeading).toBeVisible();
  await expect(page).toHaveURL(/\/Dashboard/);

  await page.context().storageState({ path: authFile });
});
