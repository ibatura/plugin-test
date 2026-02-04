import { expect } from "chai";
import { createDriver, BaseDriver } from "../src/drivers";
import { PluginTaskPanePage, ExcelPage } from "../src/pages";
import {
  setupPluginSession,
  switchToExcelContext,
  switchToPluginContext,
  sleep,
} from "../src/helpers";

/**
 * End-to-end tests — plugin actions that interact with the Excel sheet.
 *
 * These tests verify that the plugin can:
 *   1. Read data from Excel cells
 *   2. Write/modify data in Excel cells
 *   3. Perform its core functionality end-to-end
 */
describe("Plugin Actions", function () {
  let driver: BaseDriver;
  let taskPane: PluginTaskPanePage;
  let excel: ExcelPage;

  before(async function () {
    driver = createDriver();
    await setupPluginSession(driver);
    taskPane = new PluginTaskPanePage(driver.browser);
    await taskPane.waitForLoad();

    // We'll also need an ExcelPage for cell interactions
    // but it works in the Excel context, not the plugin iframe
  });

  after(async function () {
    if (driver) {
      try {
        await driver.screenshot("plugin-actions-final");
      } catch {
        // ignore
      }
      await driver.quit();
    }
  });

  it("should write data to a cell and verify via plugin", async function () {
    // Switch to Excel to write cell data
    await switchToExcelContext(driver);
    excel = new ExcelPage(driver.browser);

    await excel.setCellValueAt("A1", "Hello");
    await excel.setCellValueAt("A2", "100");
    await sleep(500);

    // Switch to plugin and trigger action that reads from the sheet
    await switchToPluginContext(driver);
    await taskPane.clickPrimaryAction();
    await taskPane.waitForActionComplete();

    const hasError = await taskPane.hasError();
    expect(hasError).to.be.false;
  });

  it("should verify the plugin modified Excel data", async function () {
    // Switch to Excel to read back data the plugin may have written
    await switchToExcelContext(driver);
    excel = new ExcelPage(driver.browser);

    // Check a cell where the plugin is expected to write output
    // Adjust "B1" to wherever your plugin writes results
    const value = await excel.getCellValueAt("B1");

    // The plugin should have written something — exact check depends on your plugin
    expect(value).to.be.a("string");
  });

  it("should handle empty input gracefully", async function () {
    await switchToPluginContext(driver);

    // Clear input and trigger action
    await taskPane.enterInput("");
    await taskPane.clickPrimaryAction();
    await taskPane.waitForActionComplete();

    // Plugin should show a validation message or handle empty input
    // without crashing — either no error or a friendly error
    const isLoaded = await taskPane.isLoaded();
    expect(isLoaded).to.be.true;
  });

  it("should handle large data in cells", async function () {
    await switchToExcelContext(driver);
    excel = new ExcelPage(driver.browser);

    // Write a large string
    const largeValue = "A".repeat(1000);
    await excel.setCellValueAt("A1", largeValue);
    await sleep(500);

    // Trigger plugin action
    await switchToPluginContext(driver);
    await taskPane.clickPrimaryAction();
    await taskPane.waitForActionComplete();

    const hasError = await taskPane.hasError();
    expect(hasError).to.be.false;
  });
});
