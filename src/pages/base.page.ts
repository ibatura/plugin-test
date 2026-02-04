import type { Browser, Element } from "webdriverio";

/**
 * Base page object — shared helpers for all page objects.
 */
export abstract class BasePage {
  constructor(protected browser: Browser) {}

  /** Wait for an element to exist and be displayed */
  protected async waitForVisible(
    selector: string,
    timeout = 10000
  ): Promise<Element> {
    const el = await this.browser.$(selector);
    await el.waitForDisplayed({ timeout });
    return el;
  }

  /** Wait for element to exist (not necessarily visible) */
  protected async waitForExist(
    selector: string,
    timeout = 10000
  ): Promise<Element> {
    const el = await this.browser.$(selector);
    await el.waitForExist({ timeout });
    return el;
  }

  /** Click an element by selector */
  protected async click(selector: string): Promise<void> {
    const el = await this.waitForVisible(selector);
    await el.click();
  }

  /** Type text into an input */
  protected async type(selector: string, text: string): Promise<void> {
    const el = await this.waitForVisible(selector);
    await el.clearValue();
    await el.setValue(text);
  }

  /** Get text content of an element */
  protected async getText(selector: string): Promise<string> {
    const el = await this.waitForVisible(selector);
    return el.getText();
  }

  /** Check if element is displayed */
  protected async isDisplayed(selector: string): Promise<boolean> {
    const el = await this.browser.$(selector);
    if (!(await el.isExisting())) return false;
    return el.isDisplayed();
  }
}
