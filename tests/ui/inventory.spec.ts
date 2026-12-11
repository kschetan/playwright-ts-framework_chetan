import { test, expect } from '@fixtures';
import { TAGS } from '@constants/tags';
import { PRODUCTS, TOTAL_PRODUCT_COUNT } from '@data/static/products';
import type { SortOption } from '@ui/pages/InventoryPage';

test.describe('Inventory', { tag: [TAGS.ui] }, () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('lists every product with a name, price and add-to-cart button', { tag: TAGS.smoke }, async ({ inventoryPage }) => {
    await expect(inventoryPage.items).toHaveCount(TOTAL_PRODUCT_COUNT);

    for (const item of await inventoryPage.items.all()) {
      await expect(item.getByTestId('inventory-item-name')).not.toBeEmpty();
      await expect(item.getByTestId('inventory-item-price')).toHaveText(/^\$\d+\.\d{2}$/);
      await expect(item.getByRole('button', { name: 'Add to cart' })).toBeEnabled();
    }
  });

  const sortCases: { option: SortOption; label: string; field: 'name' | 'price'; direction: 1 | -1 }[] = [
    { option: 'az', label: 'name A to Z', field: 'name', direction: 1 },
    { option: 'za', label: 'name Z to A', field: 'name', direction: -1 },
    { option: 'lohi', label: 'price low to high', field: 'price', direction: 1 },
    { option: 'hilo', label: 'price high to low', field: 'price', direction: -1 },
  ];

  for (const { option, label, field, direction } of sortCases) {
    test(`sorts products by ${label}`, { tag: TAGS.regression }, async ({ inventoryPage }) => {
      await inventoryPage.sortBy(option);
      await expect(inventoryPage.sortSelect).toHaveValue(option);

      if (field === 'name') {
        const names = await inventoryPage.getNames();
        expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b) * direction));
      } else {
        const prices = await inventoryPage.getPrices();
        expect(prices).toEqual([...prices].sort((a, b) => (a - b) * direction));
      }
    });
  }

  test('cart badge tracks items as they are added and removed', { tag: TAGS.regression }, async ({ inventoryPage }) => {
    const { header } = inventoryPage;

    await inventoryPage.addToCart(PRODUCTS.backpack.name, PRODUCTS.bikeLight.name, PRODUCTS.onesie.name);
    await expect(header.cartBadge).toHaveText('3');
    await expect(inventoryPage.removeButton(PRODUCTS.backpack.name)).toBeVisible();

    await inventoryPage.removeFromCart(PRODUCTS.bikeLight.name);
    await expect(header.cartBadge).toHaveText('2');

    await inventoryPage.removeFromCart(PRODUCTS.backpack.name, PRODUCTS.onesie.name);
    await expect(header.cartBadge).toBeHidden();
  });
});
