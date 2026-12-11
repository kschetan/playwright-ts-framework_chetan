import { test, expect } from '@fixtures';
import { TAGS } from '@constants/tags';
import { PRODUCTS } from '@data/static/products';

test.describe('Cart', { tag: [TAGS.ui] }, () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(PRODUCTS.backpack.name, PRODUCTS.boltTShirt.name);
  });

  test(
    'shows the selected items and keeps them when continuing to shop',
    { tag: TAGS.smoke },
    async ({ page, inventoryPage, cartPage }) => {
      await inventoryPage.header.openCart();

      await expect(page).toHaveURL(/cart\.html/);
      await expect(cartPage.itemNames).toHaveText([PRODUCTS.backpack.name, PRODUCTS.boltTShirt.name]);

      await cartPage.continueShoppingButton.click();
      await expect(inventoryPage.title).toHaveText('Products');
      await expect(inventoryPage.header.cartBadge).toHaveText('2');
    },
  );

  test('removing an item updates the cart list and badge', { tag: TAGS.regression }, async ({ inventoryPage, cartPage }) => {
    await inventoryPage.header.openCart();
    await cartPage.remove(PRODUCTS.backpack.name);

    await expect(cartPage.itemNames).toHaveText([PRODUCTS.boltTShirt.name]);
    await expect(cartPage.header.cartBadge).toHaveText('1');
  });
});
