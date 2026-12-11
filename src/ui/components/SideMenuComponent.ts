import type { Locator, Page } from '@playwright/test';

export class SideMenuComponent {
  readonly openButton: Locator;
  readonly allItemsLink: Locator;
  readonly logoutLink: Locator;
  readonly resetAppStateLink: Locator;

  constructor(page: Page) {
    this.openButton = page.getByRole('button', { name: 'Open Menu' });
    this.allItemsLink = page.getByRole('link', { name: 'All Items' });
    this.logoutLink = page.getByRole('link', { name: 'Logout' });
    this.resetAppStateLink = page.getByRole('link', { name: 'Reset App State' });
  }

  async logout(): Promise<void> {
    await this.openButton.click();
    await this.logoutLink.click();
  }

  async resetAppState(): Promise<void> {
    await this.openButton.click();
    await this.resetAppStateLink.click();
  }
}
