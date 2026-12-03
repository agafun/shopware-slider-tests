# Shopware Product Slider Accessibility Audit Report (WCAG 2.2)

**Date:** December 2, 2026  
**Target URL:** [Shopware Store Product Page](https://store.shopware.com/en/xante74111331689m/last-seen-products-slider.html)  
**Target Component:** `[data-gallery-slider="true"]`  
**Test Runners:** Playwright (`chromium`, `firefox`, `webkit`) + `@axe-core/playwright`  

---

## 1. Executive Summary

| Test Case | Chromium | Firefox | WebKit | Status |
| :--- | :---: | :---: | :---: | :--- |
| **Automated WCAG Scan (`axe-core`)** | ❌ Failed | ❌ Failed | ❌ Failed | 2 Violation Rules Found (7 total DOM nodes) |
| **Keyboard Navigation & Focus Management** | ✅ Passed | ✅ Passed | ✅ Passed | Passed for tested navigation controls |

- **Total Run Time:** `16.5s` (`3 passed`, `3 failed`).
- **Functional Keyboard Navigation** (`Tab` / `Shift+Tab` / `Enter` across pagination dots, `Next`, and `Previous` controls) passed in all three browser engines.
- **Automated Accessibility Scan** failed identically across Chromium, Firefox, and WebKit due to **2 WCAG 2.2 Level A violations** (`aria-hidden-focus` and `button-name`).

---

## 2. Detailed Playwright & Axe-Core Findings

### 🔴 Violation 1: `aria-hidden-focus` (Impact: Serious)
* **Rule ID:** `aria-hidden-focus`
* **WCAG Criterion:** `4.1.2 Name, Role, Value` (Level A)
* **Reference:** [Deque University — aria-hidden-focus](https://dequeuniversity.com/rules/axe/4.12/aria-hidden-focus?application=playwright)

#### Problem Description
Inactive slide containers carry `aria-hidden="true"` and `tabindex="-1"`, yet contain descendant elements that remain keyboard-focusable (`tabindex="0"` or enabled `<button>`). Screen reader users and keyboard users can reach interactive or focusable elements inside containers hidden from the accessibility tree.

#### Affected Elements (6 nodes)
1. **Video Cookie Consent CTA Button (`#tns1-item1`)**:
   ```html
   <div class="gallery-slider-item-container gallery-slider-item-container-video tns-item" id="tns1-item1" aria-hidden="true" tabindex="-1">
     ...
     <button class="cookie-cta-button btn btn-secondary" data-accept-cookie="YouTube Video" title="Load video" type="button">
   ```
2. **Product Gallery Images (`#tns1-item2` through `#tns1-item6`)**:
   ```html
   <div class="gallery-slider-item-container tns-item" id="tns1-item2" aria-hidden="true" tabindex="-1">
     ...
     <img class="img-fluid gallery-slider-image magnifier-image js-magnifier-image" tabindex="0" ...>
   ```

#### Remediation Guidance
- Apply `tabindex="-1"` (or `disabled` / `inert` on the inactive slide container) to focusable elements inside off-screen/inactive slides while `aria-hidden="true"` is set, and restore focusability only when the slide becomes active.

---

### 🔴 Violation 2: `button-name` (Impact: Critical)
* **Rule ID:** `button-name`
* **WCAG Criterion:** `4.1.2 Name, Role, Value` (Level A) (also impacts `1.1.1 Non-text Content`)
* **Reference:** [Deque University — button-name](https://dequeuniversity.com/rules/axe/4.12/button-name?application=playwright)

#### Problem Description
The gallery expand/fullscreen trigger button has no visible text, `aria-label`, `aria-labelledby`, or `title` attribute. Screen readers announce it only as an unlabeled button.

#### Affected Element (1 node)
```html
<button class="btn btn-secondary base-slider-custom-controls-expand gallery-slider-custom-controls-expand" data-image-gallery-expand="">
```

#### Remediation Guidance
- Add a descriptive `aria-label` (for example, `aria-label="Expand image gallery"`) or visually hidden text (`<span class="visually-hidden">Expand image gallery</span>`).
- *(Note: Hidden zoom modal buttons `.js-image-zoom-out`, `.js-image-zoom-reset`, and `.js-image-zoom-in` inside `.zoom-modal` also lack `aria-label` in the DOM and will trigger the same issue once the modal opens.)*

---

### 🟡 Incomplete / Needs Review (`axe-core`)
* **`aria-prohibited-attr`** (1 node): `<div class="gallery-slider-controls" aria-label="Carousel Navigation">` sets `aria-label` on a generic `<div>` without an explicit ARIA `role`. Assign an appropriate role (e.g., `role="group"`) or remove the unused `aria-label`.

---

## 3. Keyboard Navigation Test Results

| Sequence Step | Expected Behavior | Observed Active Element / Behavior | Result |
| :--- | :--- | :--- | :---: |
| **Initial Focus** | Focus first pagination dot (`.base-slider-dot`) | `button.base-slider-dot.tns-nav-active` | ✅ Pass |
| **Shift+Tab** | Move focus backward to Next button | `button.base-slider-controls-next.gallery-slider-controls-next.is-nav-next-inside.btn-generic` | ✅ Pass |
| **Enter on Next** | Advance to slide 2; Prev button becomes visible | Focus stays on Next button; Prev control becomes visible | ✅ Pass |
| **Shift+Tab to Prev** | Move focus backward to Prev button | `button.base-slider-controls-prev.gallery-slider-controls-prev.is-nav-prev-inside.btn-generic` | ✅ Pass |
| **Enter on Prev** | Return to slide 1; Prev button hides cleanly | Focus leaves hidden Prev button (`body` active; no focus trap) | ✅ Pass |

---

## 4. Complete WCAG 2.2 Success Criteria Assessment

> [!NOTE]
> The table below lists **all 86 active WCAG 2.2 success criteria** (plus `4.1.1 Parsing`, which was removed in WCAG 2.2).
> Statuses reflect **component-level observations** on `[data-gallery-slider="true"]` from the Playwright run, `axe-core` rule results (`passes`, `violations`, `incomplete`, `inapplicable`), and DOM inspection:
> - **Met**: Verified as passing in automated checks or Playwright functional tests.
> - **Not Met**: Verified failure observed during automated scans.
> - **Not Tested (Manual Review)**: Cannot be fully verified by automated DOM/Playwright checks alone.
> - **N/A (Component Scope)**: Content type does not exist inside `[data-gallery-slider="true"]` (or is page-level outside the slider component).

### Principle 1: Perceivable (29 Criteria)

| Criterion | Level | Status | Notes / Observed Evidence |
| :--- | :---: | :--- | :--- |
| **1.1.1 Non-text Content** | A | **Not Met** | Active `<img>` elements have `alt` text (`image-alt` passed), but the icon-only expand button (`.gallery-slider-custom-controls-expand`) lacks a text alternative (`button-name` failed). |
| **1.2.1 Audio-only and Video-only (Prerecorded)** | A | **N/A (Component Scope)** | No `<audio>` or `<video>` media elements are rendered in the DOM (video slide `#tns1-item1` is gated behind a YouTube cookie consent CTA button). |
| **1.2.2 Captions (Prerecorded)** | A | **N/A (Component Scope)** | `axe-core` `video-caption` was `inapplicable` (no `<video>` rendered prior to YouTube consent). |
| **1.2.3 Audio Description or Media Alternative (Prerecorded)** | A | **N/A (Component Scope)** | No rendered video/audio media in the initial slider DOM. |
| **1.2.4 Captions (Live)** | AA | **N/A (Component Scope)** | No live audio/video content in the slider. |
| **1.2.5 Audio Description (Prerecorded)** | AA | **N/A (Component Scope)** | No rendered prerecorded video in the initial slider DOM. |
| **1.2.6 Sign Language (Prerecorded)** | AAA | **N/A (Component Scope)** | No rendered prerecorded audio/video in the slider. |
| **1.2.7 Extended Audio Description (Prerecorded)** | AAA | **N/A (Component Scope)** | No rendered prerecorded video in the slider. |
| **1.2.8 Media Alternative (Prerecorded)** | AAA | **N/A (Component Scope)** | No rendered prerecorded media in the slider. |
| **1.2.9 Audio-only (Live)** | AAA | **N/A (Component Scope)** | No live audio in the slider. |
| **1.3.1 Info and Relationships** | A | **Not Tested (Manual Review)** | Slider container has `role="region"` and `aria-label`, but slide grouping/current-slide semantics (`aria-current`/`aria-selected` on dots, `aria-roledescription="carousel"`) require manual semantic review. |
| **1.3.2 Meaningful Sequence** | A | **Not Tested (Manual Review)** | DOM reading order of slides, expand button, prev/next controls, and pagination dots requires screen-reader verification. |
| **1.3.3 Sensory Characteristics** | A | **Not Tested (Manual Review)** | Button instructions/labels do not appear to rely solely on shape/location, but full content audit is manual. |
| **1.3.4 Orientation** | AA | **Not Tested (Manual Review)** | Suite ran only at desktop viewport (`1280×720`); portrait vs. landscape locking not tested. |
| **1.3.5 Identify Input Purpose** | AA | **N/A (Component Scope)** | `axe-core` `autocomplete-valid` was `inapplicable` (no user-input form fields in the slider). |
| **1.3.6 Identify Purpose** | AAA | **Not Tested (Manual Review)** | Programmatic landmark/icon purpose identification beyond standard ARIA is not tested. |
| **1.4.1 Use of Color** | A | **Not Tested (Manual Review)** | Active pagination dot visual state (`.tns-nav-active`) vs. inactive dots requires visual inspection for non-color cues. |
| **1.4.2 Audio Control** | A | **N/A (Component Scope)** | `axe-core` `no-autoplay-audio` was `inapplicable` (no autoplaying audio in slider). |
| **1.4.3 Contrast (Minimum)** | AA | **Not Tested (Manual Review)** | `axe-core` `color-contrast` was `inapplicable` on visible slider controls (mostly icons/images; `Load video` text is inside `aria-hidden="true"` slide). |
| **1.4.4 Resize Text** | AA | **N/A (Component Scope)** | `axe-core` `meta-viewport` was `inapplicable` inside component scope; 200% zoom testing is page-level/manual. |
| **1.4.5 Images of Text** | AA | **Not Tested (Manual Review)** | Product screenshots inside slides must be checked manually to ensure text inside screenshots is informational/essential product imagery. |
| **1.4.6 Contrast (Enhanced)** | AAA | **Not Tested (Manual Review)** | `axe-core` `color-contrast-enhanced` was `inapplicable` on visible slider controls. |
| **1.4.7 Low or No Background Audio** | AAA | **N/A (Component Scope)** | No audio tracks present in the slider. |
| **1.4.8 Visual Presentation** | AAA | **N/A (Component Scope)** | Slider component does not contain blocks of prose text. |
| **1.4.9 Images of Text (No Exception)** | AAA | **Not Tested (Manual Review)** | Product gallery screenshots may depict UI text; requires manual evaluation. |
| **1.4.10 Reflow** | AA | **Not Tested (Manual Review)** | Reflow at 320 CSS px width was not tested by the suite. |
| **1.4.11 Non-text Contrast** | AA | **Not Tested (Manual Review)** | Contrast of Prev/Next icons, Expand icon, pagination dots, and focus indicators against backgrounds requires manual contrast measurement. |
| **1.4.12 Text Spacing** | AA | **Met** | `axe-core` `avoid-inline-spacing` passed (`1` node checked). |
| **1.4.13 Content on Hover or Focus** | AA | **Not Tested (Manual Review)** | Tooltip/magnifier behavior on hover/focus requires manual verification. |

---

### Principle 2: Operable (34 Criteria)

| Criterion | Level | Status | Notes / Observed Evidence |
| :--- | :---: | :--- | :--- |
| **2.1.1 Keyboard** | A | **Met (Tested Controls)** | Playwright keyboard test passed for pagination dots, `Next`, and `Previous` (`Tab`/`Shift+Tab`/`Enter`). Note: hidden slides still expose `tabindex="0"` images (`aria-hidden-focus`), and the expand button / zoom modal were not exercised by keyboard tests. |
| **2.1.2 No Keyboard Trap** | A | **Met** | Verified in Playwright keyboard navigation test; focus moves through controls and exits cleanly when `Prev` hides on slide 1. |
| **2.1.3 Keyboard (No Exception)** | AAA | **Not Tested (Manual Review)** | Magnifier zoom interaction and full modal keyboard support not verified. |
| **2.1.4 Character Key Shortcuts** | A | **N/A (Component Scope)** | No single-character key shortcuts observed on the slider. |
| **2.2.1 Timing Adjustable** | A | **N/A (Component Scope)** | `axe-core` `meta-refresh` was `inapplicable`; no session/slider timeout observed. |
| **2.2.2 Pause, Stop, Hide** | A | **N/A (Component Scope)** | `axe-core` `blink`/`marquee` were `inapplicable`; slider does not auto-rotate. |
| **2.2.3 No Timing** | AAA | **Met** | Slider advances only on explicit user interaction (no time-dependent interaction). |
| **2.2.4 Interruptions** | AAA | **N/A (Component Scope)** | `axe-core` `meta-refresh-no-exceptions` was `inapplicable`; no automatic interruptions generated. |
| **2.2.5 Re-authenticating** | AAA | **N/A (Component Scope)** | No authenticated session state in the slider. |
| **2.2.6 Timeouts** | AAA | **N/A (Component Scope)** | No user data entry or timeout in the slider. |
| **2.3.1 Three Flashes or Below Threshold** | A | **Met** | No flashing content observed in the slider. |
| **2.3.2 Three Flashes** | AAA | **Met** | No flashing content observed in the slider. |
| **2.3.3 Animation from Interactions** | AAA | **Not Tested (Manual Review)** | `prefers-reduced-motion` behavior for slide transitions was not tested. |
| **2.4.1 Bypass Blocks** | A | **N/A (Component Scope)** | Page-level criterion (outside `[data-gallery-slider="true"]`). |
| **2.4.2 Page Titled** | A | **N/A (Component Scope)** | Page-level criterion (`document-title` inapplicable to component scan). |
| **2.4.3 Focus Order** | A | **Met (Tested Controls)** | Playwright verified sequential `Shift+Tab` focus order between pagination dot, `Next`, and `Prev` controls. Off-screen `tabindex="0"` images in `aria-hidden` slides remain an issue to fix. |
| **2.4.4 Link Purpose (In Context)** | A | **N/A (Component Scope)** | `axe-core` `link-name` was `inapplicable` (no `<a>` links inside the slider). |
| **2.4.5 Multiple Ways** | AA | **N/A (Component Scope)** | Site-level navigation criterion. |
| **2.4.6 Headings and Labels** | AA | **Not Tested (Manual Review)** | Expand button has no label; other buttons (`Previous`, `Next`, `Show image X of 7`) have descriptive `aria-label`s. |
| **2.4.7 Focus Visible** | AA | **Not Tested (Manual Review)** | Computed style checks showed a focus ring on `.base-slider-dot` (`box-shadow`) and `.gallery-slider-custom-controls-expand` (`2px solid`), whereas `.gallery-slider-controls-next` had `outlineStyle: none` on programmatic `.focus()` (needs manual `:focus-visible` keyboard check). |
| **2.4.8 Location** | AAA | **N/A (Component Scope)** | Site-level breadcrumb/navigation criterion. |
| **2.4.9 Link Purpose (Link Only)** | AAA | **N/A (Component Scope)** | No links in the slider (`identical-links-same-purpose` inapplicable). |
| **2.4.10 Section Headings** | AAA | **N/A (Component Scope)** | Component contains no prose sections/headings. |
| **2.4.11 Focus Not Obscured (Minimum)** *(WCAG 2.2)* | AA | **Not Tested (Manual Review)** | Requires visual/bounding-box verification across sticky headers/overlays during keyboard tabbing. |
| **2.4.12 Focus Not Obscured (Enhanced)** *(WCAG 2.2)* | AAA | **Not Tested (Manual Review)** | Requires manual verification that focused controls are 100% unobscured. |
| **2.4.13 Focus Appearance** *(WCAG 2.2)* | AAA | **Not Tested (Manual Review)** | Focus indicator area and 3:1 contrast ratio require manual verification (especially on `.gallery-slider-controls-next`). |
| **2.5.1 Pointer Gestures** | A | **Met** | Multi-point/path gestures are not required; single clicks/taps on `Next`, `Prev`, and dots navigate slides. |
| **2.5.2 Pointer Cancellation** | A | **Not Tested (Manual Review)** | Down-event vs. up-event activation on drag/click controls not tested. |
| **2.5.3 Label in Name** | A | **Not Tested (Manual Review)** | Buttons are icon-only (`Previous`, `Next`) or lack names (expand button); `Load video` button text matches its `title`. |
| **2.5.4 Motion Actuation** | A | **N/A (Component Scope)** | No device-motion-triggered functionality. |
| **2.5.5 Target Size (Enhanced)** | AAA | **Not Met** | Pagination dots (`.base-slider-dot`) measure `16×16` px (< `44×44` px) and expand button measures `42×40` px (< `44×44` px). (`Prev`/`Next` pass at `48×48` px.) |
| **2.5.6 Concurrent Input Mechanisms** | AAA | **Not Tested (Manual Review)** | Switching seamlessly between mouse, touch, and keyboard not tested. |
| **2.5.7 Dragging Movements** *(WCAG 2.2)* | AA | **Met** | Slide navigation does not require dragging; single-pointer `Next`, `Prev`, and pagination dot buttons are provided. |
| **2.5.8 Target Size (Minimum)** *(WCAG 2.2)* | AA | **Met** | `axe-core` `target-size` rule passed (`9` nodes): `Prev`/`Next` (`48×48` px), Expand (`42×40` px), `Load video` (`118.8×40` px), and `16×16` px pagination dots satisfy spacing exceptions. |

---

### Principle 3: Understandable (21 Criteria)

| Criterion | Level | Status | Notes / Observed Evidence |
| :--- | :---: | :--- | :--- |
| **3.1.1 Language of Page** | A | **N/A (Component Scope)** | Page-level criterion (`html-has-lang` / `html-lang-valid` inapplicable to component scan). |
| **3.1.2 Language of Parts** | AA | **N/A (Component Scope)** | `axe-core` `valid-lang` was `inapplicable` (no `lang` overrides inside slider). |
| **3.1.3 Unusual Words** | AAA | **N/A (Component Scope)** | No idioms/jargon prose in the slider. |
| **3.1.4 Abbreviations** | AAA | **N/A (Component Scope)** | No abbreviations in slider text. |
| **3.1.5 Reading Level** | AAA | **N/A (Component Scope)** | No complex prose content in the slider. |
| **3.1.6 Pronunciation** | AAA | **N/A (Component Scope)** | No text where pronunciation is ambiguous. |
| **3.2.1 On Focus** | A | **Met (Tested Controls)** | Focusing pagination dots, `Next`, and `Prev` in Playwright did not initiate any context change. |
| **3.2.2 On Input** | A | **Met (Tested Controls)** | Activating `Next` and `Prev` only changed the displayed slide without changing context. |
| **3.2.3 Consistent Navigation** | AA | **N/A (Component Scope)** | Multi-page consistency criterion. |
| **3.2.4 Consistent Identification** | AA | **Not Tested (Manual Review)** | Cross-page consistency of slider controls not tested. |
| **3.2.5 Change on Request** | AAA | **Not Tested (Manual Review)** | Full component interaction across modal/video triggers not tested. |
| **3.2.6 Consistent Help** *(WCAG 2.2)* | A | **N/A (Component Scope)** | Page/site-level help mechanism placement criterion. |
| **3.3.1 Error Identification** | A | **N/A (Component Scope)** | No form validation or user input in the slider. |
| **3.3.2 Labels or Instructions** | A | **N/A (Component Scope)** | No form input fields (`form-field-multiple-labels` inapplicable). |
| **3.3.3 Error Suggestion** | AA | **N/A (Component Scope)** | No form input errors in the slider. |
| **3.3.4 Error Prevention (Legal, Financial, Data)** | AA | **N/A (Component Scope)** | No legal, financial, or data submission in the slider. |
| **3.3.5 Help** | AAA | **N/A (Component Scope)** | No form input requiring context-sensitive help. |
| **3.3.6 Error Prevention (All)** | AAA | **N/A (Component Scope)** | No user data submission in the slider. |
| **3.3.7 Redundant Entry** *(WCAG 2.2)* | A | **N/A (Component Scope)** | No multi-step form/process entry in the slider. |
| **3.3.8 Accessible Authentication (Minimum)** *(WCAG 2.2)* | AA | **N/A (Component Scope)** | No authentication flow in the slider. |
| **3.3.9 Accessible Authentication (Enhanced)** *(WCAG 2.2)* | AAA | **N/A (Component Scope)** | No authentication flow in the slider. |

---

### Principle 4: Robust (2 Active Criteria + 1 Removed)

| Criterion | Level | Status | Notes / Observed Evidence |
| :--- | :---: | :--- | :--- |
| *4.1.1 Parsing* *(Removed in WCAG 2.2)* | A | *Obsolete / Removed* | Removed in WCAG 2.2 (`duplicate-id-aria` still passed in `axe-core`). |
| **4.1.2 Name, Role, Value** | A | **Not Met** | **Failed `axe-core`**: `aria-hidden-focus` (6 nodes) and `button-name` (1 node on `.base-slider-custom-controls-expand`). Also `aria-prohibited-attr` marked `incomplete` on `.gallery-slider-controls`. Other ARIA checks (`aria-roles`, `aria-valid-attr`, `aria-required-attr`, `nested-interactive`) passed. |
| **4.1.3 Status Messages** | AA | **Not Tested (Manual Review)** | `aria-live` is not present (`null`) on `[data-gallery-slider="true"]`; screen reader announcement of slide changes relies on button/dot state updates and needs manual verification. |

---

## 5. Summary of WCAG 2.2 Compliance Status

| Status | Count | Criteria |
| :--- | :---: | :--- |
| **Not Met** | **3** | `1.1.1` (A), `2.5.5` (AAA), `4.1.2` (A) |
| **Met / Met (Tested Controls)** | **12** | `1.4.12`, `2.1.1`*, `2.1.2`, `2.2.3`, `2.3.1`, `2.3.2`, `2.4.3`*, `2.5.1`, `2.5.7`, `2.5.8`, `3.2.1`*, `3.2.2`* *(`*` = verified for tested controls)* |
| **Not Tested (Manual Review)** | **26** | `1.3.1`, `1.3.2`, `1.3.3`, `1.3.4`, `1.3.6`, `1.4.1`, `1.4.3`, `1.4.5`, `1.4.6`, `1.4.9`, `1.4.10`, `1.4.11`, `1.4.13`, `2.1.3`, `2.3.3`, `2.4.6`, `2.4.7`, `2.4.11`, `2.4.12`, `2.4.13`, `2.5.2`, `2.5.3`, `2.5.6`, `3.2.4`, `3.2.5`, `4.1.3` |
| **N/A (Component Scope)** | **45** | Media, form/auth, page-level, and timing criteria not present in `[data-gallery-slider="true"]` *(plus `4.1.1` removed in WCAG 2.2)* |

*(Counts total 86 active WCAG 2.2 criteria: 3 + 12 + 26 + 45 = 86.)*

---

## 6. Top Remediation Priorities

1. **Label the Expand & Zoom Buttons (`4.1.2`, `1.1.1` — Critical):** Add `aria-label="Expand image gallery"` to `.gallery-slider-custom-controls-expand`, and add accessible labels to `.js-image-zoom-out`, `.js-image-zoom-reset`, and `.js-image-zoom-in` inside `.zoom-modal`.
2. **Prevent Focus Inside `aria-hidden` Slides (`4.1.2`, `2.4.3` — Serious):** Dynamically set `tabindex="-1"` (or `inert`) on `.magnifier-image` and `.cookie-cta-button` inside inactive slides while `aria-hidden="true"` is applied.
3. **Fix `.gallery-slider-controls` ARIA Attribute (`4.1.2`):** Add `role="group"` to `<div class="gallery-slider-controls" aria-label="Carousel Navigation">` or remove the `aria-label` from the unroled `<div>`.
4. **Verify Visible Focus on `Next`/`Prev` Controls (`2.4.7`, `2.4.13`):** Confirm `:focus-visible` styling renders a clear, high-contrast focus indicator on `.gallery-slider-controls-next` and `.gallery-slider-controls-prev`.
