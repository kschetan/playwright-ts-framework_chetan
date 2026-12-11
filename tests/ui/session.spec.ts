import { test, expect } from '@fixtures';
import { TAGS } from '@constants/tags';
import { LOGIN_ERRORS } from '@data/static/messages';
import { PRODUCTS } from '@data/static/products';

test.describe('Session and app state', { tag: [TAGS.ui] }, () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('logout ends the session and protects authenticated pages', { tag: TAGS.regression }, async ({ page, inventoryPage, loginPage }) => {
    await inventoryPage.menu.logout();
    await expect(loginPage.loginButton).toBeVisible();

    await page.goto('/inventory.html');
    await expect(loginPage.errorMessage).toHaveText(LOGIN_ERRORS.notLoggedIn('/inventory.html'));
  });

  test('reset app state empties the cart', { tag: TAGS.regression }, async ({ inventoryPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack.name, PRODUCTS.onesie.name);
    await expect(inventoryPage.header.cartBadge).toHaveText('2');

    await inventoryPage.menu.resetAppState();
    await expect(inventoryPage.header.cartBadge).toBeHidden();
  });
});
