---
name: Accessibility Testing
description: Guidelines, checklists, and Playwright code standards for WCAG 2.2 accessibility testing of interactive web components.
---

# Accessibility Testing (WCAG 2.2) Playbook

This skill provides the standards, checklists, and Playwright + TypeScript patterns for executing comprehensive accessibility (a11y) audits and automated tests under the Web Content Accessibility Guidelines (WCAG) 2.2.

---

## 1. Key WCAG 2.2 Success Criteria for Interactive Components

When testing components like carousels, sliders, or tab panels, focus on these critical success criteria:

### A. Perceivable
* **1.1.1 Non-text Content (Level A)**: Ensure all controls (buttons, navigation dots) have descriptive text alternatives (e.g., `aria-label="Next slide"`, `aria-label="Go to slide 2"`).
* **1.4.3 Contrast (Minimum) (Level AA)**: Text and images of text must have a contrast ratio of at least 4.5:1 (3:1 for large text).
* **1.4.11 Non-text Contrast (Level AA)**: Visual information required to identify UI components and states (like borders of active inputs or focused elements) must have a contrast ratio of at least 3:1 against adjacent colors.

### B. Operable
* **2.1.1 Keyboard (Level A)**: All functionality must be operable through a keyboard interface without requiring specific timings for individual keystrokes.
* **2.1.2 No Keyboard Trap (Level A)**: Keyboard focus must not be locked or trapped within a subsection of the page.
* **2.4.3 Focus Order (Level A)**: Navigating sequentially through components must preserve meaning and operability.
* **2.4.7 Focus Visible (Level A)**: Any keyboard-operable user interface must have a mode of operation where the keyboard focus indicator is visible.
* **2.5.3 Label in Name (Level A)**: For UI components with labels that include text or images of text, the name contains the text that is presented visually.

### C. Understandable
* **3.2.1 On Focus (Level A)**: Receiving focus must not initiate a change of context (such as submitting a form or jumping to a new page).
* **3.2.2 On Input (Level A)**: Changing the setting of any user interface component must not automatically cause a change of context unless the user has been advised of the behavior.

### D. Robust
* **4.1.2 Name, Role, Value (Level A)**: For all user interface components, the name and role can be programmatically determined; states, properties, and values that can be set by the user can be programmatically set; and notification of changes to these items is available to user agents, including assistive technologies.
  * *Slider/Carousel Roles*: `role="region"`, `aria-roledescription="carousel"`, `role="group"`, `aria-roledescription="slide"`.
  * *Controls*: `aria-controls` referencing the slider viewport/id, `aria-selected` for slide indicators/pagination dots, and `aria-live` for dynamic updates.

---

## 2. Playwright + TypeScript Implementation Patterns

### A. Automated Scanning with axe-core
Integrate `@axe-core/playwright` to scan for violations.

```typescript
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Automated Accessibility Scans', () => {
  test('should pass automated scans on initial load', async ({ page }) => {
    await page.goto('/some-page');
    
    // Wait for component to be visible
    await page.waitForSelector('.product-slider');
    
    // Run scan on the specific component to isolate issues
    const accessibilityScanResults = await new AxeBuilder({ page })
      .include('.product-slider')
      .analyze();
      
    expect(accessibilityScanResults.violations).toEqual([]);
  });
});
```

### B. Keyboard Interaction Testing
Keyboard navigation must be explicitly tested. Avoid relying solely on automated scanners, as they cannot verify correct tab-order logic or arrow-key behavior.

```typescript
test.describe('Keyboard Navigation', () => {
  test('should navigate slider controls using Tab', async ({ page }) => {
    await page.goto('/some-page');
    
    const prevButton = page.locator('.slider-prev');
    const nextButton = page.locator('.slider-next');
    
    // Move focus to the previous button
    await prevButton.focus();
    await expect(prevButton).toBeFocused();
    
    // Tab to next button
    await page.keyboard.press('Tab');
    await expect(nextButton).toBeFocused();
  });

  test('should support Arrow keys for sliding if role is slider or tablist', async ({ page }) => {
    await page.goto('/some-page');
    
    // Focus on the slider component or active tab
    const activeDot = page.locator('.slider-dot[aria-selected="true"]');
    await activeDot.focus();
    
    // Press ArrowRight to move to the next item
    await page.keyboard.press('ArrowRight');
    
    // Verify the next indicator is now active/focused
    const nextDot = page.locator('.slider-dot').nth(1);
    await expect(nextDot).toBeFocused();
    await expect(nextDot).toHaveAttribute('aria-selected', 'true');
  });
});
```

### C. Asserting ARIA Attributes and States
Verify that semantic attributes are correctly managed when the component state changes.

```typescript
test.describe('ARIA Attribute Management', () => {
  test('should toggle aria-disabled on boundary states', async ({ page }) => {
    await page.goto('/some-page');
    
    const prevButton = page.locator('.slider-prev');
    const nextButton = page.locator('.slider-next');
    
    // If slider is on the first slide, prev button should be disabled
    await expect(prevButton).toHaveAttribute('aria-disabled', 'true');
    
    // Click next to move off first slide
    await nextButton.click();
    
    // Prev button should now be active
    await expect(prevButton).toHaveAttribute('aria-disabled', 'false');
  });

  test('should update active slide visibility states', async ({ page }) => {
    await page.goto('/some-page');
    
    const slides = page.locator('.product-slide');
    
    // First slide visible to screen readers
    await expect(slides.nth(0)).toHaveAttribute('aria-hidden', 'false');
    
    // Off-screen slides hidden from screen readers
    await expect(slides.nth(3)).toHaveAttribute('aria-hidden', 'true');
  });
});
```

### D. Focus Restoring and Visual Indicators
* Ensure focus is not lost or reset to the top of the body when sliders update.
* Verify focus outline remains visible.

```typescript
test('should maintain focus visible styling', async ({ page }) => {
  await page.goto('/some-page');
  
  const nextButton = page.locator('.slider-next');
  await nextButton.focus();
  
  // Verify focus outline is visually present by checking outline CSS
  const outline = await nextButton.evaluate((el) => {
    return window.getComputedStyle(el).outlineStyle;
  });
  
  expect(outline).not.toBe('none');
});
```
