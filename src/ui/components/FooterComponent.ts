import type { Locator, Page } from '@playwright/test';

export class FooterComponent {
  readonly twitterLink: Locator;
  readonly linkedInLink: Locator;

  constructor(page: Page) {
    this.twitterLink = page.getByRole('link', { name: 'Twitter' });
    this.linkedInLink = page.getByRole('link', { name: 'LinkedIn' });
  }
}
