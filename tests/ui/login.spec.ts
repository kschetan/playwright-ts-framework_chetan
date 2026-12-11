import { test, expect } from '@fixtures';
import { env } from '@config/env.config';
import { TAGS } from '@constants/tags';
import { LOGIN_ERRORS } from '@data/static/messages';
import { USERS } from '@data/static/users';

// These tests need a logged-out browser, so they opt out of the saved session.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login', { tag: [TAGS.ui] }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user can log in and lands on the products page', { tag: TAGS.smoke }, async ({ page, loginPage, inventoryPage }) => {
    await loginPage.login(USERS.standard, env.UI_PASSWORD);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items.first()).toBeVisible();
  });

  test('locked-out user sees a clear error and stays on login', { tag: TAGS.negative }, async ({ page, loginPage }) => {
    await loginPage.login(USERS.lockedOut, env.UI_PASSWORD);

    await expect(loginPage.errorMessage).toHaveText(LOGIN_ERRORS.lockedOut);
    await expect(page).not.toHaveURL(/inventory/);
  });

  // Data-driven: one test definition, one generated test per row.
  const invalidLogins = [
    { case: 'wrong password', username: USERS.standard, password: 'not_the_password', error: LOGIN_ERRORS.invalidCredentials },
    { case: 'missing username', username: '', password: 'any_password', error: LOGIN_ERRORS.usernameRequired },
  ];

  for (const { case: scenario, username, password, error } of invalidLogins) {
    test(`login is rejected with ${scenario}`, { tag: TAGS.negative }, async ({ loginPage }) => {
      await loginPage.login(username, password);
      await expect(loginPage.errorMessage).toHaveText(error);
    });
  }
});
