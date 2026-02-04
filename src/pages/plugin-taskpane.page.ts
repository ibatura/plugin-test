import { BasePage } from "./base.page";
import type { Browser } from "webdriverio";

/**
 * Page object for the plugin's task pane UI.
 *
 * This represents the HTML content inside the plugin's task pane.
 * The selectors below are examples — replace them with the actual
 * selectors from your plugin's HTML/React/Angular UI.
 */
export class PluginTaskPanePage extends BasePage {
  // ── Selectors ───────────────────────────────────────────────────────
  // Adjust these to match your actual plugin DOM structure.

  /** The root container of the task pane app */
  private readonly root = "#app";

  /** Header / title element */
  private readonly title = '[data-testid="plugin-title"], h1, .title';

  /** Primary action button (e.g. "Run", "Submit", "Calculate") */
  private readonly primaryButton =
    '[data-testid="primary-action"], button.primary, button[type="submit"]';

  /** Status / result area */
  private readonly statusArea =
    '[data-testid="status-message"], .status, .result';

  /** Input field (generic — override in subclass if multiple) */
  private readonly inputField =
    '[data-testid="input-field"], input[type="text"], textarea';

  /** Loading spinner */
  private readonly spinner =
    '[data-testid="loading"], .spinner, .loading';

  /** Error message area */
  private readonly errorArea =
    '[data-testid="error-message"], .error, [role="alert"]';

  constructor(browser: Browser) {
    super(browser);
  }

  // ── Actions ─────────────────────────────────────────────────────────

  /** Wait until the task pane app has loaded */
  async waitForLoad(timeout = 20000): Promise<void> {
    await this.waitForExist(this.root, timeout);
  }

  /** Get the plugin title text */
  async getTitle(): Promise<string> {
    return this.getText(this.title);
  }

  /** Check if the task pane root is visible */
  async isLoaded(): Promise<boolean> {
    return this.isDisplayed(this.root);
  }

  /** Enter text into the primary input */
  async enterInput(text: string): Promise<void> {
    await this.type(this.inputField, text);
  }

  /** Click the primary action button */
  async clickPrimaryAction(): Promise<void> {
    await this.click(this.primaryButton);
  }

  /** Get status/result message text */
  async getStatusMessage(): Promise<string> {
    return this.getText(this.statusArea);
  }

  /** Wait for loading spinner to disappear */
  async waitForActionComplete(timeout = 30000): Promise<void> {
    const spinner = await this.browser.$(this.spinner);
    if (await spinner.isExisting()) {
      await spinner.waitForDisplayed({ timeout, reverse: true });
    }
  }

  /** Check if an error message is displayed */
  async hasError(): Promise<boolean> {
    return this.isDisplayed(this.errorArea);
  }

  /** Get error message text */
  async getErrorMessage(): Promise<string> {
    return this.getText(this.errorArea);
  }
}
