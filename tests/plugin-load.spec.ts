import { expect } from "chai";
import { createDriver, BaseDriver } from "../src/drivers";
import { PluginTaskPanePage } from "../src/pages";
import { setupPluginSession } from "../src/helpers";

/**
 * Smoke tests — verify the plugin loads successfully on every platform.
 */
describe("Plugin Load", function () {
  let driver: BaseDriver;
  let taskPane: PluginTaskPanePage;

  before(async function () {
    driver = createDriver();
    await setupPluginSession(driver);
    taskPane = new PluginTaskPanePage(driver.browser);
  });

  after(async function () {
    if (driver) {
      try {
        await driver.screenshot("plugin-load-final");
      } catch {
        // ignore screenshot failures on teardown
      }
      await driver.quit();
    }
  });

  it("should open Excel and load the plugin", async function () {
    const isOpen = await driver.isPluginOpen();
    expect(isOpen).to.be.true;
  });

  it("should display the plugin task pane", async function () {
    const isLoaded = await taskPane.isLoaded();
    expect(isLoaded).to.be.true;
  });

  it("should show the plugin title", async function () {
    const title = await taskPane.getTitle();
    expect(title).to.be.a("string").and.not.empty;
  });

  it("should not show any errors on initial load", async function () {
    const hasError = await taskPane.hasError();
    expect(hasError).to.be.false;
  });
});
