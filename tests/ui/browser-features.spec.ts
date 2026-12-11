import { test, expect } from '@fixtures';
import { TAGS } from '@constants/tags';
import { PRODUCTS, TOTAL_PRODUCT_COUNT } from '@data/static/products';

test.describe('Browser-level features', { tag: [TAGS.ui] }, () => {
  test(
    'app stays usable when product images fail to load (network interception)',
    { tag: TAGS.regression },
    async ({ page, inventoryPage }) => {
      const blockedRequests: string[] = [];
      await page.route(/\.(png|jpe?g|svg|webp)(\?.*)?$/, async (route) => {
        blockedRequests.push(route.request().url());
        await route.abort();
      });

      await inventoryPage.goto();

      await expect(inventoryPage.items).toHaveCount(TOTAL_PRODUCT_COUNT);
      expect(blockedRequests.length).toBeGreaterThan(0);
      const imageWidth = await inventoryPage.items
        .first()
        .locator('img')
        .evaluate((img: HTMLImageElement) => img.naturalWidth);
      expect(imageWidth).toBe(0);

      await inventoryPage.addToCart(PRODUCTS.backpack.name);
      await expect(inventoryPage.header.cartBadge).toHaveText('1');
    },
  );

  test(
    'social link opens in a new tab (multi-page handling)',
    { tag: [TAGS.regression, TAGS.external] },
    async ({ context, inventoryPage }) => {
      await inventoryPage.goto();

      const newPagePromise = context.waitForEvent('page');
      await inventoryPage.footer.twitterLink.click();
      const newPage = await newPagePromise;

      await expect(newPage).toHaveURL(/(twitter|x)\.com/);
      expect(context.pages()).toHaveLength(2);
      await newPage.close();
    },
  );
});
