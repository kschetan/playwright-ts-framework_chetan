import { test as base } from '@playwright/test';
import { CheckoutFactory, type CheckoutInfo } from '@data/factories/checkout.factory';
import { CartPage } from '@ui/pages/CartPage';
import { CheckoutCompletePage } from '@ui/pages/CheckoutCompletePage';
import { CheckoutInfoPage } from '@ui/pages/CheckoutInfoPage';
import { CheckoutOverviewPage } from '@ui/pages/CheckoutOverviewPage';
import { InventoryPage } from '@ui/pages/InventoryPage';
import { LoginPage } from '@ui/pages/LoginPage';
import { ProductDetailsPage } from '@ui/pages/ProductDetailsPage';

type UiFixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  productDetailsPage: ProductDetailsPage;
  cartPage: CartPage;
  checkoutInfoPage: CheckoutInfoPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  checkoutCompletePage: CheckoutCompletePage;
  checkoutData: CheckoutInfo;
};

/** Tests declare the page objects they need; nothing is created unless a test asks for it. */
export const test = base.extend<UiFixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  productDetailsPage: async ({ page }, use) => use(new ProductDetailsPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutInfoPage: async ({ page }, use) => use(new CheckoutInfoPage(page)),
  checkoutOverviewPage: async ({ page }, use) => use(new CheckoutOverviewPage(page)),
  checkoutCompletePage: async ({ page }, use) => use(new CheckoutCompletePage(page)),
  checkoutData: async ({}, use) => use(CheckoutFactory.build()),
});
