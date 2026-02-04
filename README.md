# Excel Plugin Autotests

Cross-platform autotest suite for Excel plugins using **TypeScript + Appium + WebdriverIO**.

Supports all three plugin platforms from a single codebase:

| Platform | Excel Version | Automation | Driver |
|---|---|---|---|
| **Windows** | Desktop (COM/VSTO) | WinAppDriver | `appium-windows-driver` |
| **Mac** | Desktop (JS) | XCUITest | `appium-mac2-driver` |
| **Web** | Office 365 (JS) | Browser WebDriver | Chrome/Edge/Firefox |

## Architecture

```
src/
├── config/             # Platform detection, Appium capabilities
├── drivers/            # Platform-specific WebDriver setup
│   ├── base.driver.ts      # Abstract base with shared API
│   ├── windows.driver.ts   # WinAppDriver for Excel.exe
│   ├── mac.driver.ts       # Mac2 driver for Excel on macOS
│   ├── web.driver.ts       # Browser driver for Office 365
│   └── driver.factory.ts   # Factory: returns driver for current platform
├── pages/              # Page Object Model
│   ├── base.page.ts         # Shared element helpers
│   ├── plugin-taskpane.page.ts  # Plugin task pane DOM interactions
│   └── excel.page.ts       # Excel cell/ribbon interactions
└── helpers/            # Utilities
    ├── wait.helpers.ts      # Polling, sleep, retry
    └── excel.helpers.ts     # Session setup, context switching

tests/
├── plugin-load.spec.ts      # Smoke: plugin opens without errors
├── plugin-taskpane.spec.ts  # UI: task pane interactions
└── plugin-actions.spec.ts   # E2E: plugin reads/writes Excel data
```

### Key Design Decisions

- **One language (TypeScript)** — a single test author maintains all three platforms.
- **Page Object Model** — UI selectors are decoupled from test logic.
- **Driver Factory** — tests are platform-agnostic; `PLATFORM` env var selects the driver.
- **Context switching** — helpers handle switching between Excel native UI and the plugin's web view / iframe.

## Prerequisites

### All platforms
- Node.js >= 18
- Appium 2 (`npm install -g appium`)

### Windows
- WinAppDriver (install from https://github.com/microsoft/WinAppDriver)
- Enable Developer Mode in Windows Settings
- `appium driver install windows`

### Mac
- Xcode Command Line Tools
- `appium driver install mac2`
- Grant Accessibility permissions to the terminal / Appium

### Web (Office 365)
- Chrome, Edge, or Firefox + matching driver
- O365 test account credentials

## Setup

```bash
# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env
# Edit .env with your paths, credentials, plugin IDs
```

## Running Tests

```bash
# Start Appium server (separate terminal)
appium

# Run tests for a specific platform
PLATFORM=windows npm test
PLATFORM=mac     npm test
PLATFORM=web     npm test

# Or use the shortcuts
npm run test:windows
npm run test:mac
npm run test:web
```

## Customization

### Updating selectors

The selectors in the page objects and drivers are examples. You need to update them to match your actual plugin:

1. **`src/drivers/windows.driver.ts`** — update AutomationId / Name selectors (use Accessibility Insights or Inspect.exe)
2. **`src/drivers/mac.driver.ts`** — update XCUITest class chain selectors (use Accessibility Inspector)
3. **`src/drivers/web.driver.ts`** — update CSS selectors for Office 365 UI
4. **`src/pages/plugin-taskpane.page.ts`** — update `data-testid` / CSS selectors to match your plugin's HTML

### Adding new tests

1. Create a new `.spec.ts` file in `tests/`
2. Use `createDriver()` + `setupPluginSession()` for setup
3. Use page objects for interactions
4. Use `switchToPluginContext()` / `switchToExcelContext()` when crossing boundaries

### Finding selectors

| Platform | Tool |
|---|---|
| Windows | Accessibility Insights, Inspect.exe, WinAppDriver UI Recorder |
| Mac | Accessibility Inspector (Xcode), appium-inspector |
| Web | Browser DevTools (F12) |
