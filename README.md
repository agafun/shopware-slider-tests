# Shopware Slider Accessibility Tests

Accessibility tests for the Shopware Product Slider, built with Playwright and axe-core. The automated checks target WCAG 2.2, including the WCAG 2.0 and 2.1 A/AA rules inherited by WCAG 2.2 and the WCAG 2.2 AA rules supported by axe-core.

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

The accessibility test suite runs in Chromium, Firefox, and WebKit against the Shopware demo site. Manual review findings are also included in the reports. Automated checks cover only issues that can be reliably evaluated by tools; they do not establish full WCAG conformance. HTML reports and test artifacts are written to local output folders and are excluded from Git.

## Reports

The accessibility audit reports are in `accessibility_report_01.md` and `accessibility_report_02.md`.
