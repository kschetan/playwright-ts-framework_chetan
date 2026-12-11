import { test as setup, expect } from '@playwright/test';
import { env } from '@config/env.config';
import { STORAGE_STATE } from '@constants/auth';
import { USERS } from '@data/static/users';
import { LoginPage } from '@ui/pages/LoginPage';

/**
 * Runs once before the UI projects. Logs in a single time and saves cookies + localStorage,
 * so UI tests start already authenticated instead of repeating the login screen.
 */
setup('authenticate as standard user', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(USERS.standard, env.UI_PASSWORD);
  await expect(page).toHaveURL(/inventory\.html/);
  await page.context().storageState({ path: STORAGE_STATE.standardUser });
});
