# Shopware Slider Tests

Accessibility and functional tests for the Shopware Product Slider, built with Playwright and axe-core.

## Requirements

- Node.js
- npm

## Setup

```bash
npm ci
npx playwright install
```

## Run tests

```bash
npm test
```

The Playwright configuration runs the suite in Chromium, Firefox, and WebKit against the Shopware demo site. HTML reports and test artifacts are written to local output folders and are excluded from Git.

## Reports

The accessibility audit reports are in `accessibility_report_01.md` and `accessibility_report_02.md`.
