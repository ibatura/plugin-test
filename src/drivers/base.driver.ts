import { remote, type Browser } from "webdriverio";
import { getAppiumUrl, getCapabilities, getPlatform, type Platform } from "../config";

/**
 * Base driver — wraps WebdriverIO Browser and exposes a unified API
 * that platform-specific drivers extend.
 */
export abstract class BaseDriver {
  public browser!: Browser;
  public readonly platform: Platform;

  constructor() {
    this.platform = getPlatform();
  }

  /** Create the WebDriver / Appium session */
  async init(): Promise<void> {
    const caps = getCapabilities();
    const isDesktop = this.platform === "windows" || this.platform === "mac";

    this.browser = await remote({
      hostname: process.env.APPIUM_HOST ?? "localhost",
      port: Number(process.env.APPIUM_PORT ?? 4723),
      path: isDesktop ? "/" : "/wd/hub",
      logLevel: "warn",
      ...caps,
    });
  }

  /** Tear down the session */
  async quit(): Promise<void> {
    if (this.browser) {
      await this.browser.deleteSession();
    }
  }

  /** Take a screenshot and return path */
  async screenshot(name: string): Promise<string> {
    const fs = await import("fs");
    const path = await import("path");
    const dir = path.resolve("screenshots");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const filePath = path.join(dir, `${name}-${Date.now()}.png`);
    const data = await this.browser.takeScreenshot();
    fs.writeFileSync(filePath, data, "base64");
    return filePath;
  }

  /** Platform-specific: open a workbook or navigate to O365 */
  abstract openWorkbook(pathOrUrl: string): Promise<void>;

  /** Platform-specific: activate / open the plugin task pane */
  abstract openPlugin(): Promise<void>;

  /** Platform-specific: check if the plugin task pane is visible */
  abstract isPluginOpen(): Promise<boolean>;

  /** Platform-specific: close the plugin task pane */
  abstract closePlugin(): Promise<void>;
}
