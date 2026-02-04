import { BaseDriver } from "./base.driver";

/**
 * Windows desktop driver.
 *
 * Uses WinAppDriver (via appium-windows-driver) to automate Excel.exe.
 * UI elements are located with Windows accessibility selectors
 * (AutomationId, Name, ClassName).
 *
 * Typical flow:
 *   1. Appium launches Excel.exe (configured in capabilities)
 *   2. We navigate the Ribbon → Insert → Add-ins to load the plugin
 *   3. The plugin task pane is an embedded web view — we switch to it
 */
export class WindowsDriver extends BaseDriver {
  // ── Locators (adjust AutomationId / Name to match your plugin) ──────
  private readonly ribbonInsertTab = "~TabInsert"; // AutomationId
  private readonly myAddInsButton = "~GroupMyAddins"; // AutomationId
  private readonly pluginName =
    process.env.WINDOWS_PLUGIN_NAME ?? "MyExcelPlugin";
  private readonly taskPaneSelector = '[Name="Task Pane"]';

  async openWorkbook(filePath: string): Promise<void> {
    // If Excel was launched with a workbook arg, it's already open.
    // Otherwise use File > Open via keyboard shortcut.
    await this.browser.keys(["Control", "o"]);
    await this.browser.pause(1000);

    // Type path into the Open dialog
    const pathInput = await this.browser.$('[AutomationId="1148"]');
    await pathInput.waitForExist({ timeout: 5000 });
    await pathInput.setValue(filePath);
    await this.browser.keys(["Enter"]);
    await this.browser.pause(3000);
  }

  async openPlugin(): Promise<void> {
    // Click Insert tab on Ribbon
    const insertTab = await this.browser.$(this.ribbonInsertTab);
    await insertTab.waitForExist({ timeout: 10000 });
    await insertTab.click();
    await this.browser.pause(500);

    // Click My Add-ins
    const addInsBtn = await this.browser.$(this.myAddInsButton);
    await addInsBtn.waitForExist({ timeout: 5000 });
    await addInsBtn.click();
    await this.browser.pause(1000);

    // Select the plugin by name in the add-ins dialog
    const plugin = await this.browser.$(`[Name="${this.pluginName}"]`);
    await plugin.waitForExist({ timeout: 10000 });
    await plugin.click();
    await this.browser.pause(500);

    // Click Add / OK button
    const addButton = await this.browser.$('[Name="Add"]');
    if (await addButton.isExisting()) {
      await addButton.click();
    }

    await this.browser.pause(2000);
  }

  async isPluginOpen(): Promise<boolean> {
    const taskPane = await this.browser.$(this.taskPaneSelector);
    return taskPane.isExisting();
  }

  async closePlugin(): Promise<void> {
    const closeBtn = await this.browser.$(
      `${this.taskPaneSelector} [Name="Close"]`
    );
    if (await closeBtn.isExisting()) {
      await closeBtn.click();
    }
  }

  /**
   * Switch into the plugin's embedded WebView.
   * The task pane hosts a web view; we need to switch context to interact
   * with the plugin's HTML/JS UI.
   */
  async switchToPluginWebView(): Promise<void> {
    // Get available window handles
    const handles = await this.browser.getWindowHandles();

    // The plugin web view is usually the last handle
    for (const handle of handles) {
      await this.browser.switchToWindow(handle);
      const title = await this.browser.getTitle();
      if (title.toLowerCase().includes("task pane") || title.includes(this.pluginName)) {
        return;
      }
    }
    // If no matching title, fall back to the last handle
    if (handles.length > 1) {
      await this.browser.switchToWindow(handles[handles.length - 1]);
    }
  }

  /** Switch back to the main Excel window */
  async switchToExcel(): Promise<void> {
    const handles = await this.browser.getWindowHandles();
    if (handles.length > 0) {
      await this.browser.switchToWindow(handles[0]);
    }
  }
}
