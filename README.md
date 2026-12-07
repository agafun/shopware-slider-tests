# Shopware Slider Accessibility Tests

Accessibility audit of the Shopware Product Slider against WCAG 2.2. It combines automated Playwright/axe-core scans, keyboard accessibility checks, ARC Toolkit findings, and manual review results as they are collected.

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

The Playwright/axe-core checks run in Chromium, Firefox, and WebKit against the Shopware product page. axe-core scans the slider component using WCAG 2.0 and 2.1 A/AA rules plus the WCAG 2.2 AA rules it supports. Keyboard tests exercise the slider controls. ARC Toolkit results are recorded from the browser extension review, and manual findings will be added with their observed behavior and test context. Automated scans cannot verify every WCAG criterion; this is a component-level audit, not a full-page conformance claim.

## Reports

The consolidated accessibility audit, including findings, their source, WCAG criterion mapping, and remediation recommendations, is in [`accessibility_report.md`](accessibility_report.md).

## How findings are sourced

- **axe-core:** Playwright scan results, scoped to `[data-gallery-slider="true"]`, from the dated run recorded in the report. The report lists the browser engines and enabled WCAG tags.
- **Keyboard checks:** Playwright observations of focus order and keyboard operation of the slider controls.
- **ARC Toolkit:** findings from the browser extension review, supplied for inclusion in the report. They are kept distinct from axe-core results because the tools identify different issue types.
- **Manual review:** observations will be added with the relevant test steps and context as those checks are performed.

The report keeps tool findings and manual observations attributable to their source; a clean automated scan alone is not treated as proof of WCAG conformance.
