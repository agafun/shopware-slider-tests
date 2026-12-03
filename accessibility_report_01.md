# Shopware Product Slider Accessibility Audit Report

**Date:** September 2, 2026  
**Target URL:** [Shopware Store Product Page](https://store.shopware.com/en/xante74111331689m/last-seen-products-slider.html)  
**Target Component:** `[data-gallery-slider="true"]`  
**Test Runners:** Playwright (Chromium, Firefox, WebKit)  

---

## 1. Executive Summary

| Test Suite | Chromium | Firefox | WebKit | Status |
| :--- | :---: | :---: | :---: | :---: |
| **Automated WCAG Scan (`axe-core`)** | ❌ Failed | ❌ Failed | ❌ Failed | 2 Violations Found |
| **Keyboard Navigation & Focus Management** | ✅ Passed | ✅ Passed | ✅ Passed | Fully Operable |

The **Keyboard Navigation and Focus Management** functional tests passed across all browsers. However, the automated accessibility audit revealed **2 distinct WCAG violations** impacting screen reader users and keyboard navigation efficiency.

---

## 2. Detailed WCAG Audit Findings

### 🔴 Violation 1: `aria-hidden-focus` (Impact: Serious)
* **Rule ID:** `aria-hidden-focus`
* **WCAG Criteria:** [4.1.2 Name, Role, Value (Level A)](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), [2.1.1 Keyboard (Level A)](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html)
* **Help URL:** [Deque University Rule Explanation](https://dequeuniversity.com/rules/axe/4.12/aria-hidden-focus)

#### Problem Description
Elements with `aria-hidden="true"` (inactive slider slides) contain interactive/focusable elements. When a screen reader user navigates the DOM, aria-hidden elements are hidden from the accessibility tree, but screen reader or keyboard focus can still land on focusable child elements, causing broken navigation and confusion.

#### Affected Elements
1. **Video Cookie CTA Button** (`#tns1-item1`):
   ```html
   <div class="gallery-slider-item-container gallery-slider-item-container-video tns-item" id="tns1-item1" aria-hidden="true" tabindex="-1">
     <!-- Focusable child button inside aria-hidden slide -->
     <button class="cookie-cta-button btn btn-secondary" data-accept-cookie="YouTube Video" title="Load video" type="button">
   ```
2. **Product Image Magnifiers** (`#tns1-item2` through `#tns1-item6`):
   ```html
   <div class="gallery-slider-item-container tns-item" id="tns1-item2" aria-hidden="true" tabindex="-1">
     <!-- Focusable image inside aria-hidden slide -->
     <img class="img-fluid gallery-slider-image magnifier-image" tabindex="0" ...>
   ```

#### Remediation Guidance
- Ensure elements within off-screen/inactive slides have `tabindex="-1"` (or `disabled`) while `aria-hidden="true"` is set.
- Update TinySlider (or slider script) to dynamically update `tabindex="-1"` on interactive controls inside hidden slides, and restore `tabindex="0"` only when the slide becomes active.

---

### 🔴 Violation 2: `button-name` (Impact: Critical)
* **Rule ID:** `button-name`
* **WCAG Criteria:** [4.1.2 Name, Role, Value (Level A)](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), [1.1.1 Non-text Content (Level A)](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html)
* **Help URL:** [Deque University Rule Explanation](https://dequeuniversity.com/rules/axe/4.12/button-name)

#### Problem Description
The gallery expand / fullscreen modal trigger button does not have discernible text, an `aria-label`, an `aria-labelledby` reference, or a `title` attribute. Assistive technologies (screen readers) announce this control simply as "button" with no purpose indicated.

#### Affected Element
```html
<button class="btn btn-secondary base-slider-custom-controls-expand gallery-slider-custom-controls-expand" data-image-gallery-expand="">
```

#### Remediation Guidance
- Add an explicit `aria-label` attribute to the button:
  ```html
  <button aria-label="Expand image gallery" class="btn btn-secondary base-slider-custom-controls-expand ...">
  ```
- Alternatively, include visually hidden text within the button:
  ```html
  <button class="...">
    <span class="sr-only">Expand image gallery</span>
  </button>
  ```

---

## 3. Keyboard Navigation Test Results

| Sequence Step | Expected Behavior | Actual Behavior | Result |
| :--- | :--- | :--- | :---: |
| **Initial Focus** | Focus pagination dot (`.base-slider-dot`) | Active element: `button.base-slider-dot.tns-nav-active` | ✅ Pass |
| **Shift+Tab** | Move focus to Next button | Active element: `button.gallery-slider-controls-next` | ✅ Pass |
| **Enter on Next** | Advance to Slide 2 | Slide transitions, Prev control becomes visible | ✅ Pass |
| **Shift+Tab to Prev** | Focus Prev button | Active element: `button.gallery-slider-controls-prev` | ✅ Pass |
| **Enter on Prev** | Return to Slide 1 | Slide transitions, focus gracefully restored | ✅ Pass |

---

## 4. Recommendations & Next Steps

1. **Fix Critical Button Labels**: Add `aria-label="Expand gallery"` to `.gallery-slider-custom-controls-expand`.
2. **Manage Tabindex in Inactive Slides**: Ensure images (`.magnifier-image`) and buttons (`.cookie-cta-button`) inside inactive slides receive `tabindex="-1"` when `aria-hidden="true"` is applied to their container.
