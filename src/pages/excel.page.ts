import { BasePage } from "./base.page";
import type { Browser } from "webdriverio";
import { getPlatform, type Platform } from "../config";

/**
 * Page object for Excel-specific interactions.
 *
 * Handles cell selection, reading values, and Ribbon interactions
 * that differ between Windows desktop, Mac desktop, and Excel Online.
 */
export class ExcelPage extends BasePage {
  private readonly platform: Platform;

  constructor(browser: Browser) {
    super(browser);
    this.platform = getPlatform();
  }

  // ── Cell operations ─────────────────────────────────────────────────

  /** Navigate to a cell by address (e.g., "A1", "B2") */
  async goToCell(address: string): Promise<void> {
    switch (this.platform) {
      case "windows":
        // Click the Name Box and type the address
        await this.click('[AutomationId="NameBox"]');
        await this.browser.pause(200);
        await this.browser.keys(address.split(""));
        await this.browser.keys(["Enter"]);
        break;

      case "mac":
        await this.click(
          '-ios class chain:**/XCUIElementTypeTextField[`identifier == "NameBox"`]'
        );
        await this.browser.pause(200);
        await this.browser.keys(address.split(""));
        await this.browser.keys(["Return"]);
        break;

      case "web":
        await this.click('[data-unique-id="NameBox"], #NameBox');
        await this.browser.pause(200);
        const nameBox = await this.browser.$(
          '[data-unique-id="NameBox"], #NameBox'
        );
        await nameBox.setValue(address);
        await this.browser.keys(["Enter"]);
        break;
    }

    await this.browser.pause(500);
  }

  /** Type a value into the currently selected cell */
  async setCellValue(value: string): Promise<void> {
    await this.browser.keys(value.split(""));
    await this.browser.keys(["Enter"]);
    await this.browser.pause(300);
  }

  /** Navigate to a cell and set its value */
  async setCellValueAt(address: string, value: string): Promise<void> {
    await this.goToCell(address);
    await this.setCellValue(value);
  }

  /** Read the value of the currently selected cell from the formula bar */
  async getCurrentCellValue(): Promise<string> {
    switch (this.platform) {
      case "windows": {
        const formulaBar = await this.browser.$('[AutomationId="FormulaBar"]');
        return formulaBar.getText();
      }
      case "mac": {
        const formulaBar = await this.browser.$(
          '-ios class chain:**/XCUIElementTypeTextField[`identifier == "FormulaBar"`]'
        );
        return formulaBar.getValue() as Promise<string>;
      }
      case "web": {
        const formulaBar = await this.browser.$(
          '[data-unique-id="FormulaBar"], #formulaBarTextDivId'
        );
        return formulaBar.getText();
      }
    }
  }

  /** Navigate to a cell and read its value */
  async getCellValueAt(address: string): Promise<string> {
    await this.goToCell(address);
    return this.getCurrentCellValue();
  }
}
