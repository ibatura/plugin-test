/**
 * Appium/WebDriver capabilities for each platform.
 *
 * - Windows: uses appium-windows-driver to automate Excel desktop via WinAppDriver
 * - Mac: uses appium-mac2-driver (XCUITest-based) to automate Excel on macOS
 * - Web: uses standard browser WebDriver for Office 365 in the browser
 */

export type Platform = "windows" | "mac" | "web";

export function getPlatform(): Platform {
  const p = (process.env.PLATFORM ?? "web").toLowerCase();
  if (p === "windows" || p === "mac" || p === "web") return p;
  throw new Error(`Unknown PLATFORM "${p}". Use: windows | mac | web`);
}

export function getAppiumUrl(): string {
  const host = process.env.APPIUM_HOST ?? "localhost";
  const port = process.env.APPIUM_PORT ?? "4723";
  return `http://${host}:${port}`;
}

/** Windows desktop capabilities — drives Excel.exe via WinAppDriver */
export function windowsCapabilities(): WebdriverIO.Config {
  return {
    capabilities: {
      platformName: "Windows",
      "appium:automationName": "Windows",
      "appium:app": process.env.WINDOWS_EXCEL_APP_PATH
        ?? "C:\\Program Files\\Microsoft Office\\root\\Office16\\EXCEL.EXE",
      "appium:appArguments": process.env.TEST_WORKBOOK_PATH ?? "",
      "appium:newCommandTimeout": 120,
    } as any,
  };
}

/** Mac desktop capabilities — drives Excel via mac2 driver */
export function macCapabilities(): WebdriverIO.Config {
  return {
    capabilities: {
      platformName: "mac",
      "appium:automationName": "Mac2",
      "appium:bundleId":
        process.env.MAC_EXCEL_BUNDLE_ID ?? "com.microsoft.Excel",
      "appium:arguments": process.env.TEST_WORKBOOK_PATH
        ? [process.env.TEST_WORKBOOK_PATH]
        : [],
      "appium:newCommandTimeout": 120,
    } as any,
  };
}

/** Web / Office 365 capabilities — standard browser session */
export function webCapabilities(): WebdriverIO.Config {
  const browser = (process.env.BROWSER ?? "chrome").toLowerCase();
  return {
    capabilities: {
      browserName: browser,
      ...(browser === "chrome"
        ? {
            "goog:chromeOptions": {
              args: ["--start-maximized", "--disable-notifications"],
            },
          }
        : {}),
    } as any,
  };
}

export function getCapabilities(): WebdriverIO.Config {
  const platform = getPlatform();
  switch (platform) {
    case "windows":
      return windowsCapabilities();
    case "mac":
      return macCapabilities();
    case "web":
      return webCapabilities();
  }
}
