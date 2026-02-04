import { BaseDriver } from "./base.driver";

/**
 * Office 365 / Web driver.
 *
 * Uses standard browser WebDriver (Chrome, Edge, Firefox) to automate
 * Excel Online at office.com. The plugin loads inside an iframe.
 *
 * Typical flow:
 *   1. Open browser → office.com → sign in
 *   2. Open/create a workbook in Excel Online
 *   3. Insert the add-in via the Ribbon
 *   4. Switch into the plugin iframe to interact with its UI
 */
export class WebDriver extends BaseDriver {
  // ── Selectors for Office 365 web UI ─────────────────────────────────
  private readonly signInEmailInput = 'input[type="email"]';
  private readonly signInPasswordInput = 'input[type="password"]';
  private readonly signInNextButton = 'input[type="submit"]';

  private readonly insertTab = '[data-unique-id="InsertTab"]';
  private readonly addInsButton = '[data-unique-id="ReactAddins"]';
  private readonly pluginId = process.env.O365_PLUGIN_ID ?? "your-plugin-id";
  private readonly taskPaneIframe = 'iframe[title="Task Pane"]';

  async init(): Promise<void> {
    await super.init();
    // Maximize browser window
    await this.browser.maximizeWindow();
  }

  /** Sign in to Office 365 */
  async signIn(): Promise<void> {
    const email = process.env.O365_EMAIL;
    const password = process.env.O365_PASSWORD;
    if (!email || !password) {
      throw new Error("O365_EMAIL and O365_PASSWORD env vars are required");
    }

    await this.browser.url("https://www.office.com");
    await this.browser.pause(2000);

    // Click sign in if needed
    const signInLink = await this.browser.$('a[data-task="signin"]');
    if (await signInLink.isExisting()) {
      await signInLink.click();
      await this.browser.pause(2000);
    }

    // Enter email
    const emailInput = await this.browser.$(this.signInEmailInput);
    await emailInput.waitForExist({ timeout: 15000 });
    await emailInput.setValue(email);
    const nextBtn = await this.browser.$(this.signInNextButton);
    await nextBtn.click();
    await this.browser.pause(2000);

    // Enter password
    const pwInput = await this.browser.$(this.signInPasswordInput);
    await pwInput.waitForExist({ timeout: 10000 });
    await pwInput.setValue(password);
    const signInBtn = await this.browser.$(this.signInNextButton);
    await signInBtn.click();
    await this.browser.pause(3000);

    // Handle "Stay signed in?" prompt
    const staySignedInBtn = await this.browser.$(this.signInNextButton);
    if (await staySignedInBtn.isExisting()) {
      await staySignedInBtn.click();
      await this.browser.pause(2000);
    }
  }

  async openWorkbook(urlOrPath: string): Promise<void> {
    if (urlOrPath.startsWith("http")) {
      // Direct link to a workbook
      await this.browser.url(urlOrPath);
    } else {
      // Create a new blank workbook from Office home
      await this.browser.url("https://www.office.com/launch/excel");
      await this.browser.pause(3000);

      // Click "New blank workbook"
      const newWorkbook = await this.browser.$(
        '[data-unique-id="NewBlankWorkbook"], [aria-label*="Blank workbook"]'
      );
      if (await newWorkbook.isExisting()) {
        await newWorkbook.click();
      }
    }
    await this.browser.pause(5000);
  }

  async openPlugin(): Promise<void> {
    // Click Insert tab
    const insertTabEl = await this.browser.$(this.insertTab);
    await insertTabEl.waitForExist({ timeout: 15000 });
    await insertTabEl.click();
    await this.browser.pause(1000);

    // Click Add-ins button
    const addInsBtn = await this.browser.$(this.addInsButton);
    await addInsBtn.waitForExist({ timeout: 10000 });
    await addInsBtn.click();
    await this.browser.pause(2000);

    // Search for and insert the plugin
    const searchInput = await this.browser.$('input[placeholder*="Search"]');
    if (await searchInput.isExisting()) {
      await searchInput.setValue(this.pluginId);
      await this.browser.pause(1000);
    }

    // Click the plugin tile / Add button
    const pluginTile = await this.browser.$(
      `[data-addin-id="${this.pluginId}"], [aria-label*="${this.pluginId}"]`
    );
    if (await pluginTile.isExisting()) {
      await pluginTile.click();
      await this.browser.pause(1000);
    }

    const addButton = await this.browser.$('button*=Add');
    if (await addButton.isExisting()) {
      await addButton.click();
    }

    await this.browser.pause(3000);
  }

  async isPluginOpen(): Promise<boolean> {
    const iframe = await this.browser.$(this.taskPaneIframe);
    return iframe.isExisting();
  }

  async closePlugin(): Promise<void> {
    // Look for the close button on the task pane header
    const closeBtn = await this.browser.$(
      '[aria-label="Close task pane"], button[title="Close"]'
    );
    if (await closeBtn.isExisting()) {
      await closeBtn.click();
    }
  }

  /** Switch into the plugin's iframe to interact with its DOM */
  async switchToPluginIframe(): Promise<void> {
    const iframe = await this.browser.$(this.taskPaneIframe);
    await iframe.waitForExist({ timeout: 15000 });
    await this.browser.switchToFrame(iframe);
  }

  /** Switch back to the main Excel Online page */
  async switchToMain(): Promise<void> {
    await this.browser.switchToParentFrame();
  }
}
