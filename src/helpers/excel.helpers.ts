import { BaseDriver } from "../drivers/base.driver";
import { WindowsDriver } from "../drivers/windows.driver";
import { MacDriver } from "../drivers/mac.driver";
import { WebDriver } from "../drivers/web.driver";

/**
 * Higher-level helpers that combine driver + page actions for common
 * test setup scenarios.
 */

/**
 * Full setup: initialize driver, sign in (web), open workbook, open plugin.
 * Returns the ready-to-use driver.
 */
export async function setupPluginSession(
  driver: BaseDriver,
  workbookPath?: string
): Promise<void> {
  await driver.init();

  // Web platform needs sign-in first
  if (driver instanceof WebDriver) {
    await driver.signIn();
  }

  // Open workbook
  const path =
    workbookPath ??
    process.env.TEST_WORKBOOK_PATH ??
    "new"; // "new" triggers blank workbook on web
  await driver.openWorkbook(path);

  // Open the plugin
  await driver.openPlugin();

  // Switch into the plugin's web context
  await switchToPluginContext(driver);
}

/** Switch the driver context into the plugin's web view / iframe */
export async function switchToPluginContext(
  driver: BaseDriver
): Promise<void> {
  if (driver instanceof WindowsDriver) {
    await driver.switchToPluginWebView();
  } else if (driver instanceof MacDriver) {
    await driver.switchToPluginWebView();
  } else if (driver instanceof WebDriver) {
    await driver.switchToPluginIframe();
  }
}

/** Switch back to the main Excel context */
export async function switchToExcelContext(
  driver: BaseDriver
): Promise<void> {
  if (driver instanceof WindowsDriver) {
    await driver.switchToExcel();
  } else if (driver instanceof MacDriver) {
    await driver.switchToNative();
  } else if (driver instanceof WebDriver) {
    await driver.switchToMain();
  }
}
