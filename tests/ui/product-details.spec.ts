import { test, expect } from '@fixtures';
import { TAGS } from '@constants/tags';
import { PRODUCTS } from '@data/static/products';

test.describe('Product details', { tag: [TAGS.ui] }, () => {
  test(
    'shows product information and supports add to cart from the details page',
    { tag: TAGS.regression },
    async ({ page, inventoryPage, productDetailsPage }) => {
      const product = PRODUCTS.backpack;
      await inventoryPage.goto();
      await inventoryPage.openProduct(product.name);

      await expect(page).toHaveURL(/inventory-item\.html\?id=\d+/);
      await expect(productDetailsPage.name).toHaveText(product.name);
      await expect(productDetailsPage.description).not.toBeEmpty();
      await expect(productDetailsPage.price).toHaveText(`$${product.price}`);

      await productDetailsPage.addToCartButton.click();
      await expect(productDetailsPage.removeButton).toBeVisible();
      await expect(productDetailsPage.header.cartBadge).toHaveText('1');

      await productDetailsPage.backButton.click();
      await expect(inventoryPage.title).toHaveText('Products');
      await expect(inventoryPage.removeButton(product.name)).toBeVisible();
    },
  );
});
