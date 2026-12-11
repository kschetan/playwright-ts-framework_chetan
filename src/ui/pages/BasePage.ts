import type { Locator, Page } from '@playwright/test';
import { FooterComponent } from '@ui/components/FooterComponent';
import { HeaderComponent } from '@ui/components/HeaderComponent';
import { SideMenuComponent } from '@ui/components/SideMenuComponent';

/**
 * Deliberately lean: shared components, navigation and the page title.
 * Page objects expose locators and business actions; assertions stay in tests.
 */
export abstract class BasePage {
  protected abstract readonly path: string;

  readonly header: HeaderComponent;
  readonly menu: SideMenuComponent;
  readonly footer: FooterComponent;
  readonly title: Locator;

  constructor(protected readonly page: Page) {
    this.header = new HeaderComponent(page);
    this.menu = new SideMenuComponent(page);
    this.footer = new FooterComponent(page);
    this.title = page.getByTestId('title');
  }

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }
}
