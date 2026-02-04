import { expect } from "chai";
import { createDriver, BaseDriver } from "../src/drivers";
import { PluginTaskPanePage } from "../src/pages";
import { setupPluginSession, switchToExcelContext, switchToPluginContext } from "../src/helpers";
import { sleep } from "../src/helpers";

/**
 * Task pane interaction tests.
 * Verifies the plugin's UI elements respond correctly.
 */
describe("Plugin Task Pane", function () {
  let driver: BaseDriver;
  let taskPane: PluginTaskPanePage;

  before(async function () {
    driver = createDriver();
    await setupPluginSession(driver);
    taskPane = new PluginTaskPanePage(driver.browser);
    await taskPane.waitForLoad();
  });

  after(async function () {
    if (driver) {
      try {
        await driver.screenshot("plugin-taskpane-final");
      } catch {
        // ignore
      }
      await driver.quit();
    }
  });

  it("should accept input text", async function () {
    await taskPane.enterInput("test value");
    // If we got here without errors, input was accepted
  });

  it("should trigger the primary action", async function () {
    await taskPane.clickPrimaryAction();
    await taskPane.waitForActionComplete();

    const hasError = await taskPane.hasError();
    expect(hasError).to.be.false;
  });

  it("should display a result after the action", async function () {
    const status = await taskPane.getStatusMessage();
    expect(status).to.be.a("string").and.not.empty;
  });

  it("should allow switching between plugin and Excel", async function () {
    // Switch to Excel context
    await switchToExcelContext(driver);
    await sleep(500);

    // Switch back to plugin
    await switchToPluginContext(driver);
    await sleep(500);

    const isLoaded = await taskPane.isLoaded();
    expect(isLoaded).to.be.true;
  });

  it("should close the plugin and reopen it", async function () {
    // Switch to Excel context to close the pane
    await switchToExcelContext(driver);
    await driver.closePlugin();
    await sleep(1000);

    const isOpenAfterClose = await driver.isPluginOpen();
    expect(isOpenAfterClose).to.be.false;

    // Reopen
    await driver.openPlugin();
    await switchToPluginContext(driver);
    await sleep(1000);

    const isOpenAfterReopen = await driver.isPluginOpen();
    // Note: need to switch back to Excel context to check
    await switchToExcelContext(driver);
    const reopened = await driver.isPluginOpen();
    expect(reopened).to.be.true;
  });
});
