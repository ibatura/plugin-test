import { getPlatform } from "../config";
import { BaseDriver } from "./base.driver";
import { WindowsDriver } from "./windows.driver";
import { MacDriver } from "./mac.driver";
import { WebDriver } from "./web.driver";

/**
 * Factory that returns the correct driver for the current platform.
 * The test specs call this so they remain platform-agnostic.
 */
export function createDriver(): BaseDriver {
  switch (getPlatform()) {
    case "windows":
      return new WindowsDriver();
    case "mac":
      return new MacDriver();
    case "web":
      return new WebDriver();
  }
}
