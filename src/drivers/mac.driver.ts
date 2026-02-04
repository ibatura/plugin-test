import { BaseDriver } from "./base.driver";

/**
 * Mac desktop driver.
 *
 * Uses appium-mac2-driver (XCUITest-based) to automate Excel on macOS.
 * UI elements are located via accessibility labels / identifiers
 * exposed by the macOS accessibility tree.
 *
 * Typical flow:
 *   1. Appium launches Excel via bundleId
 *   2. We navigate the menu bar → Insert → Add-ins to load the plugin
 *   3. The plugin task pane is a WKWebView — we switch context to it
 */
export class MacDriver extends BaseDriver {
  private readonly pluginName =
    process.env.MAC_PLUGIN_NAME ?? "MyExcelPlugin";

  async openWorkbook(filePath: string): Promise<void> {
    // Use Cmd+O to open file dialog
    await this.browser.keys(["Meta", "o"]);
    await this.browser.pause(1500);

    // In the Open dialog, use Cmd+Shift+G to enter path directly
    await this.browser.keys(["Meta", "Shift", "g"]);
    await this.browser.pause(500);

    // Type the file path
    const pathField = await this.browser.$(
      '-ios class chain:**/XCUIElementTypeTextField'
    );
    await pathField.waitForExist({ timeout: 5000 });
    await pathField.setValue(filePath);
    await this.browser.keys(["Return"]);
    await this.browser.pause(1000);

    // Click Open
    const openBtn = await this.browser.$(
      '-ios class chain:**/XCUIElementTypeButton[`label == "Open"`]'
    );
    if (await openBtn.isExisting()) {
      await openBtn.click();
    }
    await this.browser.pause(3000);
  }

  async openPlugin(): Promise<void> {
    // Navigate via menu bar: Insert → Add-ins → My Add-ins
    const insertMenu = await this.browser.$(
      '-ios class chain:**/XCUIElementTypeMenuBarItem[`title == "Insert"`]'
    );
    await insertMenu.waitForExist({ timeout: 10000 });
    await insertMenu.click();
    await this.browser.pause(500);

    const addInsItem = await this.browser.$(
      '-ios class chain:**/XCUIElementTypeMenuItem[`title CONTAINS "Add-ins"`]'
    );
    await addInsItem.waitForExist({ timeout: 5000 });
    await addInsItem.click();
    await this.browser.pause(1000);

    // Find the plugin in the list
    const plugin = await this.browser.$(
      `-ios class chain:**/XCUIElementTypeStaticText[\`label == "${this.pluginName}"\`]`
    );
    await plugin.waitForExist({ timeout: 10000 });
    await plugin.click();
    await this.browser.pause(500);

    // Click Insert/Add
    const insertBtn = await this.browser.$(
      '-ios class chain:**/XCUIElementTypeButton[`label == "Insert"` OR `label == "Add"`]'
    );
    if (await insertBtn.isExisting()) {
      await insertBtn.click();
    }
    await this.browser.pause(2000);
  }

  async isPluginOpen(): Promise<boolean> {
    const taskPane = await this.browser.$(
      '-ios class chain:**/XCUIElementTypeGroup[`label CONTAINS "Task Pane"`]'
    );
    return taskPane.isExisting();
  }

  async closePlugin(): Promise<void> {
    const closeBtn = await this.browser.$(
      '-ios class chain:**/XCUIElementTypeButton[`label == "Close"`]'
    );
    if (await closeBtn.isExisting()) {
      await closeBtn.click();
    }
  }

  /**
   * Switch context into the plugin's WKWebView.
   * macOS Excel hosts add-in task panes in a WKWebView; we can switch
   * context to interact with the HTML content.
   */
  async switchToPluginWebView(): Promise<void> {
    const contexts = await this.browser.getContexts();
    const webContext = (contexts as string[]).find((c: string) =>
      c.startsWith("WEBVIEW")
    );
    if (webContext) {
      await (this.browser as any).switchContext(webContext);
    }
  }

  /** Switch back to native Excel context */
  async switchToNative(): Promise<void> {
    await (this.browser as any).switchContext("NATIVE_APP");
  }
}
