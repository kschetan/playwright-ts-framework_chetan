import { test, expect } from '@fixtures';
import { TAGS } from '@constants/tags';
import { CHECKOUT_ERRORS } from '@data/static/messages';
import { PRODUCTS, TAX_RATE } from '@data/static/products';
import { roundCurrency } from '@utils/price';

test.describe('Checkout', { tag: [TAGS.ui] }, () => {
  test(
    'user can complete a purchase end to end',
    { tag: [TAGS.smoke, TAGS.e2e] },
    async ({ page, inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage, checkoutCompletePage, checkoutData }) => {
      // test.step makes the HTML report read like business steps instead of raw clicks.
      await test.step('Add products to the cart', async () => {
        await inventoryPage.goto();
        await inventoryPage.addToCart(PRODUCTS.backpack.name, PRODUCTS.fleeceJacket.name);
        await expect(inventoryPage.header.cartBadge).toHaveText('2');
      });

      await test.step('Review cart and start checkout', async () => {
        await inventoryPage.header.openCart();
        await expect(cartPage.items).toHaveCount(2);
        await cartPage.checkoutButton.click();
      });

      await test.step('Enter customer information', async () => {
        await checkoutInfoPage.submit(checkoutData);
        await expect(page).toHaveURL(/checkout-step-two\.html/);
      });

      await test.step('Confirm the order', async () => {
        await expect(checkoutOverviewPage.itemNames).toHaveText([PRODUCTS.backpack.name, PRODUCTS.fleeceJacket.name]);
        await checkoutOverviewPage.finishButton.click();
      });

      await test.step('Verify order confirmation', async () => {
        await expect(checkoutCompletePage.completeHeader).toHaveText('Thank you for your order!');
        await expect(checkoutCompletePage.header.cartBadge).toBeHidden();
      });
    },
  );

  test('customer information fields are validated one by one', { tag: TAGS.negative }, async ({ checkoutInfoPage, checkoutData }) => {
    await checkoutInfoPage.goto();

    await checkoutInfoPage.continueButton.click();
    await expect(checkoutInfoPage.errorMessage).toHaveText(CHECKOUT_ERRORS.firstNameRequired);

    await checkoutInfoPage.enterDetails({ firstName: checkoutData.firstName });
    await checkoutInfoPage.continueButton.click();
    await expect(checkoutInfoPage.errorMessage).toHaveText(CHECKOUT_ERRORS.lastNameRequired);

    await checkoutInfoPage.enterDetails({ lastName: checkoutData.lastName });
    await checkoutInfoPage.continueButton.click();
    await expect(checkoutInfoPage.errorMessage).toHaveText(CHECKOUT_ERRORS.postalCodeRequired);
  });

  test(
    'order overview calculates subtotal, tax and total correctly',
    { tag: TAGS.regression },
    async ({ inventoryPage, checkoutInfoPage, checkoutOverviewPage, checkoutData }) => {
      await inventoryPage.goto();
      await inventoryPage.addToCart(PRODUCTS.backpack.name, PRODUCTS.bikeLight.name, PRODUCTS.boltTShirt.name);
      await checkoutInfoPage.goto();
      await checkoutInfoPage.submit(checkoutData);

      const summary = await checkoutOverviewPage.getSummary();
      const expectedSubtotal = roundCurrency(summary.itemPrices.reduce((sum, price) => sum + price, 0));
      const expectedTax = roundCurrency(expectedSubtotal * TAX_RATE);

      expect(summary.itemPrices).toEqual([PRODUCTS.backpack.price, PRODUCTS.bikeLight.price, PRODUCTS.boltTShirt.price]);
      expect(summary.subtotal).toBeCloseTo(expectedSubtotal, 2);
      expect(summary.tax).toBeCloseTo(expectedTax, 2);
      expect(summary.total).toBeCloseTo(expectedSubtotal + expectedTax, 2);
    },
  );
});
