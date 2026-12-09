# Shopware Product Slider Accessibility Audit Report (WCAG 2.2)

**Date:** December 7, 2026
**Target URL:** [Shopware Store Product Page](https://store.shopware.com/en/xante74111331689m/last-seen-products-slider.html)  
**Target Component:** `[data-gallery-slider="true"]`  
**Test Runners:** Playwright (`chromium`, `firefox`, `webkit`) + `@axe-core/playwright`  

**Audit context and sources:** This is an ongoing, component-level WCAG 2.2 audit. Automated axe-core results and Playwright keyboard checks come from the run dated December 7, 2026. WCAG Color Contrast Checker was used for manual checks of contrast-related criteria (1.4.3, 1.4.6, and 1.4.11); its results are noted in the criteria table. ARC Toolkit findings in Section 4 and manual keyboard findings in Section 5 were supplied separately; their run date and browser were not provided. Findings from different sources may overlap, and each is identified by source so that no single tool is presented as a complete WCAG assessment.

---

## 1. Executive Summary

| Test Case | Chromium | Firefox | WebKit | Status |
| :--- | :---: | :---: | :---: | :--- |
| **Automated WCAG 2.2 Scan (`axe-core`)** | ❌ Failed | ❌ Failed | ❌ Failed | 2 violation rules found (7 total DOM nodes); no `target-size` violation reported |
| **Keyboard Accessibility & Focus Management** | ✅ Passed | ✅ Passed | ✅ Passed | Passed for tested navigation controls |

- **Total Run Time:** `15.0s` (`3 passed`, `3 failed`; two accessibility tests in each of three browsers).
- **Keyboard Accessibility** (`Tab` / `Shift+Tab` / `Enter` across pagination dots, `Next`, and `Previous` controls) passed in all three browser engines.
- **Automated axe-core Scan** failed identically across Chromium, Firefox, and WebKit due to `aria-hidden-focus` and `button-name`, affecting 7 DOM nodes. The scan explicitly enabled the WCAG 2.2 AA `target-size` rule; it reported no violation for that rule.
- **ARC Toolkit** reported additional issue categories beyond axe-core. Several findings overlap with the axe-core results (`aria-hidden` focusable content and the unnamed expand control); others concern the controls container's ARIA, SVG semantics, duplicate IDs, and an image in the tab order. See Section 4 for details and source attribution.
- **Manual keyboard review** found a broken “Skip image gallery” link, focus stops on every slide including hidden ones before the controls, and no visible focus indicator on Next, Previous, or Close when expanded. See Section 5.
- **Overall WCAG 2.2 result:** the tested page/component does **not** pass this audit. Findings include failures involving images of text, animation from interactions, bypassing blocks, focus order, visible focus, target size, and accessible names/roles. Automated and supplied manual/tool results do not cover every criterion; see Section 6 for the full assessment. This is not a full-page conformance claim.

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

## 4. ARC Toolkit Findings

The ARC Toolkit findings below were supplied from a separate browser-extension review. They overlap with axe-core on hidden focusable slide content and the unnamed expand control, and add other issue types. ARC labels some items against WCAG 2.1; the same success criteria are assessed here within the WCAG 2.2 audit.

### 4.1 ARIA label on a generic element (WCAG 2.2 SC 4.1.2, A)

ARC reports `aria-label` on the generic `.gallery-slider-controls` element, which has no role that supports the attribute. Give the container an appropriate semantic role such as `role="group"` (or use a suitably labelled navigation landmark), or remove the label if it is unnecessary.

### 4.2 Focusable content inside hidden slides (WCAG 2.2 SC 4.1.2, A)

ARC lists the video slide and five image slides with `aria-hidden="true"` while descendants remain focusable. This overlaps with axe-core's `aria-hidden-focus` result. Make inactive slides and their descendants unavailable to keyboard focus, for example with `inert`, and restore interaction only for the active slide.

### 4.3 Expand button and its SVG lack an accessible name (WCAG 2.2 SC 4.1.2, A; SC 1.1.1, A)

The expand button has no programmatic name, and its SVG is its only content but is also unnamed. Add a clear accessible name to the button, such as `aria-label="Expand image gallery"`. Treat the SVG as decorative with `aria-hidden="true"`; if it conveys information independently, provide an image role and accessible name instead. The unnamed button overlaps with axe-core's `button-name` finding.

### 4.4 Image in the tab order without a role (WCAG 2.2 SC 4.1.2, A)

ARC flags an image with `tabindex="0"` but no interactive role. If the image is not interactive, remove it from the tab order. If it activates zoom, expose that action as a keyboard-operable control, preferably a button with an accessible name.

### 4.5 Duplicate SVG ID (WCAG 2.2 SC 4.1.2, A)

ARC reports a duplicate `meteor-icon-kit__regular-chevron-left-s` ID on an SVG. Make IDs unique wherever multiple inline icons are rendered; remove the IDs if they are not needed for references.

### 4.6 SVG icons without image semantics (WCAG 2.2 SC 1.1.1, A)

ARC identifies the expand, left-chevron, and right-chevron SVGs as lacking an image role. First determine whether each icon is decorative or meaningful. Hide decorative SVGs from assistive technology and ensure their containing buttons have names; for an informative SVG, use `role="img"` with an accessible name.

---

## 5. Manual Keyboard Tests

The keyboard findings below were supplied for this report. The test date and browser were not provided.

### 5.1 Broken “Skip image gallery” link (WCAG 2.2 SC 2.4.1, A)

The link text is “Skip image gallery” and its `href` points to `#content-after-target-018ee0a0135271bdb1f1d9b03b29fe8e`, but no element on the page has that ID. Activating the link therefore does not bypass the gallery. Add the referenced ID to the intended destination after the gallery and verify keyboard activation moves the user there.

### 5.2 Focus order includes hidden slides (WCAG 2.2 SC 2.4.3, A; related SC 4.1.2, A)

The observed sequence is the skip link, every slide (including slides that are not visible), then Expand and Next. After the visible slide, users should be able to move to the gallery controls without tabbing through all hidden slides. Remove inactive slides and their descendants from the tab order (for example, with `inert`) and retest the complete sequence.

### 5.3 No visible focus indicator on gallery controls (WCAG 2.2 SC 2.4.7, AA; follow-up for SC 2.4.13, AAA)

No visible keyboard focus was observed on Next, Previous, or Close when the gallery is expanded, so SC 2.4.7 is not met. The lack of any visible indicator also means SC 2.4.13 is not met: the indicator cannot meet the required minimum area or contrast when it is absent. Add a visible `:focus-visible` indicator that meets both criteria.

---

## 6. Complete WCAG 2.2 Success Criteria Assessment

> [!NOTE]
> The table below lists **all 86 active WCAG 2.2 success criteria** (plus `4.1.1 Parsing`, which was removed in WCAG 2.2).
> Statuses reflect **component-level observations** on `[data-gallery-slider="true"]` from axe-core scans, Playwright keyboard accessibility checks, the supplied ARC Toolkit findings, and DOM inspection. The automated scan selects WCAG 2.0 and 2.1 A/AA tags and the WCAG 2.2 AA tag; axe-core's `target-size` rule is enabled explicitly because it is disabled by default. This does not assess every success criterion. Manual review is still required, and this report is not a WCAG conformance claim:
> - **Met**: No violation was found in the cited automated checks or manual review for the criterion.
> - **Not Met**: Verified failure observed in automated scans, ARC findings, or manual keyboard review.
> - **Not Tested**: The available evidence is insufficient to determine whether the criterion is met.
> - **N/A**: Content type does not exist inside `[data-gallery-slider="true"]` (or is page-level outside the slider component).

<table>
<caption>WCAG 2.2 success criteria assessment for the Shopware Product Slider</caption>
<thead>
<tr><th scope="col">Criterion</th><th scope="col">Level</th><th scope="col">Status</th><th scope="col">Notes / Observed Evidence</th></tr>
</thead>
<tbody>
<tr><th colspan="4" scope="rowgroup">Principle 1: Perceivable</th></tr>
<tr><td><strong>1.1.1 Non-text Content</strong></td><td>A</td><td><strong>Not Met</strong></td><td>Active <code>&lt;img&gt;</code> elements have <code>alt</code> text (<code>image-alt</code> passed), but axe-core flags the unnamed expand button and ARC reports its sole SVG lacks an accessible name/image role; ARC also flags the expand and chevron SVGs for missing image roles.</td></tr>
<tr><td><strong>1.2.1 Audio-only and Video-only (Prerecorded)</strong></td><td>A</td><td><strong>N/A</strong></td><td>No <code>&lt;audio&gt;</code> or <code>&lt;video&gt;</code> media elements are rendered in the DOM (video slide <code>#tns1-item1</code> is gated behind a YouTube cookie consent CTA button).</td></tr>
<tr><td><strong>1.2.2 Captions (Prerecorded)</strong></td><td>A</td><td><strong>N/A</strong></td><td><code>axe-core</code> <code>video-caption</code> was <code>inapplicable</code> (no <code>&lt;video&gt;</code> rendered prior to YouTube consent).</td></tr>
<tr><td><strong>1.2.3 Audio Description or Media Alternative (Prerecorded)</strong></td><td>A</td><td><strong>N/A</strong></td><td>No rendered video/audio media in the initial slider DOM.</td></tr>
<tr><td><strong>1.2.4 Captions (Live)</strong></td><td>AA</td><td><strong>N/A</strong></td><td>No live audio/video content in the slider.</td></tr>
<tr><td><strong>1.2.5 Audio Description (Prerecorded)</strong></td><td>AA</td><td><strong>N/A</strong></td><td>No rendered prerecorded video in the initial slider DOM.</td></tr>
<tr><td><strong>1.2.6 Sign Language (Prerecorded)</strong></td><td>AAA</td><td><strong>N/A</strong></td><td>No rendered prerecorded audio/video in the slider.</td></tr>
<tr><td><strong>1.2.7 Extended Audio Description (Prerecorded)</strong></td><td>AAA</td><td><strong>N/A</strong></td><td>No rendered prerecorded video in the slider.</td></tr>
<tr><td><strong>1.2.8 Media Alternative (Prerecorded)</strong></td><td>AAA</td><td><strong>N/A</strong></td><td>No rendered prerecorded media in the slider.</td></tr>
<tr><td><strong>1.2.9 Audio-only (Live)</strong></td><td>AAA</td><td><strong>N/A</strong></td><td>No live audio in the slider.</td></tr>
<tr><td><strong>1.3.1 Info and Relationships</strong></td><td>A</td><td><strong>Not Met</strong></td><td>Manual VoiceOver testing found that after a slide change, the user cannot access the active slide's content, such as its image. The active view's content and relationships are therefore not properly exposed in the accessibility tree. Update the carousel so the active slide and its content are available and readable by screen readers after each change.</td></tr>
<tr><td><strong>1.3.2 Meaningful Sequence</strong></td><td>A</td><td><strong>Met</strong></td><td>Manual review found no violation in the meaningful sequence of the slider content and controls.</td></tr>
<tr><td><strong>1.3.3 Sensory Characteristics</strong></td><td>A</td><td><strong>Met</strong></td><td>Manual review found no violation.</td></tr>
<tr><td><strong>1.3.4 Orientation</strong></td><td>AA</td><td><strong>Met</strong></td><td>Manual testing found no orientation-related violation.</td></tr>
<tr><td><strong>1.3.5 Identify Input Purpose</strong></td><td>AA</td><td><strong>N/A</strong></td><td><code>axe-core</code> <code>autocomplete-valid</code> was <code>inapplicable</code> (no user-input form fields in the slider).</td></tr>
<tr><td><strong>1.3.6 Identify Purpose</strong></td><td>AAA</td><td><strong>Not Met</strong></td><td>The gallery expand/fullscreen button has no programmatic name. Its purpose therefore cannot be programmatically determined; axe-core reports this as <code>button-name</code>. Give the button a descriptive accessible name, such as “Expand image gallery.”</td></tr>
<tr><td><strong>1.4.1 Use of Color</strong></td><td>A</td><td><strong>Met</strong></td><td>Manual review found no violation.</td></tr>
<tr><td><strong>1.4.2 Audio Control</strong></td><td>A</td><td><strong>N/A</strong></td><td><code>axe-core</code> <code>no-autoplay-audio</code> was <code>inapplicable</code> (no autoplaying audio in slider).</td></tr>
<tr><td><strong>1.4.3 Contrast (Minimum)</strong></td><td>AA</td><td><strong>Met</strong></td><td>Manual contrast check with the WCAG Color Contrast Checker found no violation.</td></tr>
<tr><td><strong>1.4.4 Resize Text</strong></td><td>AA</td><td><strong>N/A</strong></td><td><code>axe-core</code> <code>meta-viewport</code> was <code>inapplicable</code> inside component scope; 200% zoom testing is page-level/manual.</td></tr>
<tr><td><strong>1.4.5 Images of Text</strong></td><td>AA</td><td><strong>Not Met</strong></td><td>Product screenshots contain substantial small interface/settings text that can be presented as text, with no equivalent text description. Although the visual appearance of a Shopware UI panel may be considered essential, this audit conservatively records Not Met because the text information has no equivalent. Replace or supplement the screenshot text with scalable HTML text, for example a list of options and configuration steps in the slide description or beside the gallery.</td></tr>
<tr><td><strong>1.4.6 Contrast (Enhanced)</strong></td><td>AAA</td><td><strong>Met</strong></td><td>Manual contrast check with the WCAG Color Contrast Checker found no violation. The <code>axe-core</code> <code>color-contrast-enhanced</code> rule was <code>inapplicable</code> on visible slider controls.</td></tr>
<tr><td><strong>1.4.7 Low or No Background Audio</strong></td><td>AAA</td><td><strong>N/A</strong></td><td>No audio tracks present in the slider.</td></tr>
<tr><td><strong>1.4.8 Visual Presentation</strong></td><td>AAA</td><td><strong>N/A</strong></td><td>Slider component does not contain blocks of prose text.</td></tr>
<tr><td><strong>1.4.9 Images of Text (No Exception)</strong></td><td>AAA</td><td><strong>Not Met</strong></td><td>Within the audited gallery, screenshots include text rendered as pixels. This AAA criterion has no essential exception for images of text. Replace or supplement the screenshot text with scalable HTML text, for example a list of options and configuration steps in the slide description or beside the gallery.</td></tr>
<tr><td><strong>1.4.10 Reflow</strong></td><td>AA</td><td><strong>Met</strong></td><td>Manual testing found no reflow-related violation.</td></tr>
<tr><td><strong>1.4.11 Non-text Contrast</strong></td><td>AA</td><td><strong>Met</strong></td><td>Manual non-text contrast check with the WCAG Color Contrast Checker found no violation.</td></tr>
<tr><td><strong>1.4.12 Text Spacing</strong></td><td>AA</td><td><strong>N/A</strong></td><td>No text content is present within the slider to assess against this criterion.</td></tr>
<tr><td><strong>1.4.13 Content on Hover or Focus</strong></td><td>AA</td><td><strong>Met</strong></td><td>Manual review of content shown on hover or focus found no violation.</td></tr>
</tbody>
<tbody>
<tr><th colspan="4" scope="rowgroup">Principle 2: Operable</th></tr>
<tr><td><strong>2.1.1 Keyboard</strong></td><td>A</td><td><strong>Met</strong></td><td>Playwright checks passed for keyboard operation of the pagination dots, <code>Next</code>, and <code>Previous</code>. Manual keyboard testing found no keyboard accessibility issues.</td></tr>
<tr><td><strong>2.1.2 No Keyboard Trap</strong></td><td>A</td><td><strong>Met</strong></td><td>Verified in Playwright keyboard navigation test; focus moves through controls and exits cleanly when <code>Prev</code> hides on slide 1.</td></tr>
<tr><td><strong>2.1.3 Keyboard (No Exception)</strong></td><td>AAA</td><td><strong>Met</strong></td><td>Manual testing found no keyboard accessibility violation.</td></tr>
<tr><td><strong>2.1.4 Character Key Shortcuts</strong></td><td>A</td><td><strong>N/A</strong></td><td>No single-character key shortcuts observed on the slider.</td></tr>
<tr><td><strong>2.2.1 Timing Adjustable</strong></td><td>A</td><td><strong>N/A</strong></td><td><code>axe-core</code> <code>meta-refresh</code> was <code>inapplicable</code>; no session/slider timeout observed.</td></tr>
<tr><td><strong>2.2.2 Pause, Stop, Hide</strong></td><td>A</td><td><strong>N/A</strong></td><td><code>axe-core</code> <code>blink</code>/<code>marquee</code> were <code>inapplicable</code>; slider does not auto-rotate.</td></tr>
<tr><td><strong>2.2.3 No Timing</strong></td><td>AAA</td><td><strong>Met</strong></td><td>Slider advances only on explicit user interaction (no time-dependent interaction).</td></tr>
<tr><td><strong>2.2.4 Interruptions</strong></td><td>AAA</td><td><strong>N/A</strong></td><td><code>axe-core</code> <code>meta-refresh-no-exceptions</code> was <code>inapplicable</code>; no automatic interruptions generated.</td></tr>
<tr><td><strong>2.2.5 Re-authenticating</strong></td><td>AAA</td><td><strong>N/A</strong></td><td>No authenticated session state in the slider.</td></tr>
<tr><td><strong>2.2.6 Timeouts</strong></td><td>AAA</td><td><strong>N/A</strong></td><td>No user data entry or timeout in the slider.</td></tr>
<tr><td><strong>2.3.1 Three Flashes or Below Threshold</strong></td><td>A</td><td><strong>Met</strong></td><td>No flashing content observed in the slider.</td></tr>
<tr><td><strong>2.3.2 Three Flashes</strong></td><td>AAA</td><td><strong>Met</strong></td><td>No flashing content observed in the slider.</td></tr>
<tr><td><strong>2.3.3 Animation from Interactions</strong></td><td>AAA</td><td><strong>Not Met</strong></td><td>Manual testing found that every <code>Next</code>/<code>Previous</code> activation animates the slide transition. Enabling <code>prefers-reduced-motion: reduce</code> does not disable the movement, and no other mechanism is available to turn off the animation.</td></tr>
<tr><td><strong>2.4.1 Bypass Blocks</strong></td><td>A</td><td><strong>Not Met</strong></td><td>Manual keyboard review found that “Skip image gallery” points to a fragment ID that does not exist on the page, so it cannot bypass the gallery.</td></tr>
<tr><td><strong>2.4.2 Page Titled</strong></td><td>A</td><td><strong>N/A</strong></td><td>Page-level criterion (<code>document-title</code> inapplicable to component scan).</td></tr>
<tr><td><strong>2.4.3 Focus Order</strong></td><td>A</td><td><strong>Not Met</strong></td><td>Manual keyboard review found the sequence moves from the skip link through all slides, including hidden slides, before reaching Expand and Next. After the visible slide, users should reach the gallery controls without tabbing through every hidden slide. ARC also flags a focusable image without an interactive role.</td></tr>
<tr><td><strong>2.4.4 Link Purpose (In Context)</strong></td><td>A</td><td><strong>N/A</strong></td><td><code>axe-core</code> <code>link-name</code> was <code>inapplicable</code> (no <code>&lt;a&gt;</code> links inside the slider).</td></tr>
<tr><td><strong>2.4.5 Multiple Ways</strong></td><td>AA</td><td><strong>N/A</strong></td><td>Site-level navigation criterion.</td></tr>
<tr><td><strong>2.4.6 Headings and Labels</strong></td><td>AA</td><td><strong>Met</strong></td><td>Manual review found no issues with the labels of existing slider controls.</td></tr>
<tr><td><strong>2.4.7 Focus Visible</strong></td><td>AA</td><td><strong>Not Met</strong></td><td>Manual keyboard review found no visible focus indicator on <code>Next</code>, <code>Previous</code>, or <code>Close</code> when the gallery is expanded.</td></tr>
<tr><td><strong>2.4.8 Location</strong></td><td>AAA</td><td><strong>N/A</strong></td><td>Site-level breadcrumb/navigation criterion.</td></tr>
<tr><td><strong>2.4.9 Link Purpose (Link Only)</strong></td><td>AAA</td><td><strong>N/A</strong></td><td>No links in the slider (<code>identical-links-same-purpose</code> inapplicable).</td></tr>
<tr><td><strong>2.4.10 Section Headings</strong></td><td>AAA</td><td><strong>N/A</strong></td><td>Component contains no prose sections/headings.</td></tr>
<tr><td><strong>2.4.11 Focus Not Obscured (Minimum)</strong> <em>(WCAG 2.2)</em></td><td>AA</td><td><strong>Not Tested</strong></td><td>Because keyboard focus is not visible on the tested controls, it is not possible to determine whether the focus is obscured.</td></tr>
<tr><td><strong>2.4.12 Focus Not Obscured (Enhanced)</strong> <em>(WCAG 2.2)</em></td><td>AAA</td><td><strong>Not Tested</strong></td><td>Because keyboard focus is not visible on the tested controls, it is not possible to determine whether the focus is obscured.</td></tr>
<tr><td><strong>2.4.13 Focus Appearance</strong> <em>(WCAG 2.2)</em></td><td>AAA</td><td><strong>Not Met</strong></td><td>No visible focus indicator was observed on <code>Next</code>, <code>Previous</code>, or <code>Close</code> when expanded. With no indicator, the minimum area and contrast requirements cannot be met.</td></tr>
<tr><td><strong>2.5.1 Pointer Gestures</strong></td><td>A</td><td><strong>Met</strong></td><td>Multi-point/path gestures are not required; single clicks/taps on <code>Next</code>, <code>Prev</code>, and dots navigate slides.</td></tr>
<tr><td><strong>2.5.2 Pointer Cancellation</strong></td><td>A</td><td><strong>Met</strong></td><td>Manual review found no violation.</td></tr>
<tr><td><strong>2.5.3 Label in Name</strong></td><td>A</td><td><strong>N/A</strong></td><td>The applicable slider controls are icon-only and have no visible text labels to match against their accessible names. Missing accessible names are assessed separately under criteria such as <code>1.3.6</code> and <code>4.1.2</code>.</td></tr>
<tr><td><strong>2.5.4 Motion Actuation</strong></td><td>A</td><td><strong>N/A</strong></td><td>No device-motion-triggered functionality.</td></tr>
<tr><td><strong>2.5.5 Target Size (Enhanced)</strong></td><td>AAA</td><td><strong>Not Met</strong></td><td>Pagination dots (<code>.base-slider-dot</code>) measure <code>16×16</code> px (&lt; <code>44×44</code> px) and expand button measures <code>42×40</code> px (&lt; <code>44×44</code> px). (<code>Prev</code>/<code>Next</code> pass at <code>48×48</code> px.)</td></tr>
<tr><td><strong>2.5.6 Concurrent Input Mechanisms</strong></td><td>AAA</td><td><strong>Met</strong></td><td>Manual testing with a mouse, keyboard, and mobile touchscreen confirmed that the slider can be operated with the available input mechanisms.</td></tr>
<tr><td><strong>2.5.7 Dragging Movements</strong> <em>(WCAG 2.2)</em></td><td>AA</td><td><strong>Met</strong></td><td>Slide navigation does not require dragging; single-pointer <code>Next</code>, <code>Prev</code>, and pagination dot buttons are provided.</td></tr>
<tr><td><strong>2.5.8 Target Size (Minimum)</strong> <em>(WCAG 2.2)</em></td><td>AA</td><td><strong>Met</strong></td><td><code>axe-core</code> <code>target-size</code> rule was explicitly enabled and produced no violation in the December 7 run. Previous measurements recorded <code>Prev</code>/<code>Next</code> (<code>48×48</code> px), Expand (<code>42×40</code> px), <code>Load video</code> (<code>118.8×40</code> px), and <code>16×16</code> px pagination dots; spacing exceptions were applied.</td></tr>
</tbody>
<tbody>
<tr><th colspan="4" scope="rowgroup">Principle 3: Understandable</th></tr>
<tr><td><strong>3.1.1 Language of Page</strong></td><td>A</td><td><strong>N/A</strong></td><td>Page-level criterion (<code>html-has-lang</code> / <code>html-lang-valid</code> inapplicable to component scan).</td></tr>
<tr><td><strong>3.1.2 Language of Parts</strong></td><td>AA</td><td><strong>N/A</strong></td><td><code>axe-core</code> <code>valid-lang</code> was <code>inapplicable</code> (no <code>lang</code> overrides inside slider).</td></tr>
<tr><td><strong>3.1.3 Unusual Words</strong></td><td>AAA</td><td><strong>N/A</strong></td><td>No idioms/jargon prose in the slider.</td></tr>
<tr><td><strong>3.1.4 Abbreviations</strong></td><td>AAA</td><td><strong>N/A</strong></td><td>No abbreviations in slider text.</td></tr>
<tr><td><strong>3.1.5 Reading Level</strong></td><td>AAA</td><td><strong>N/A</strong></td><td>No complex prose content in the slider.</td></tr>
<tr><td><strong>3.1.6 Pronunciation</strong></td><td>AAA</td><td><strong>N/A</strong></td><td>No text where pronunciation is ambiguous.</td></tr>
<tr><td><strong>3.2.1 On Focus</strong></td><td>A</td><td><strong>Met</strong></td><td>Playwright checks and manual review found no violation.</td></tr>
<tr><td><strong>3.2.2 On Input</strong></td><td>A</td><td><strong>Met</strong></td><td>Playwright checks and manual review found no violation.</td></tr>
<tr><td><strong>3.2.3 Consistent Navigation</strong></td><td>AA</td><td><strong>N/A</strong></td><td>Multi-page consistency criterion.</td></tr>
<tr><td><strong>3.2.4 Consistent Identification</strong></td><td>AA</td><td><strong>Met</strong></td><td>Manual review confirmed consistent identification of the slider controls.</td></tr>
<tr><td><strong>3.2.5 Change on Request</strong></td><td>AAA</td><td><strong>Met</strong></td><td>Slide transitions occur only after the user activates a navigation control. Focusing or hovering over controls does not change the view; activating <code>Next</code> or <code>Previous</code> causes only the requested slide change.</td></tr>
<tr><td><strong>3.2.6 Consistent Help</strong> <em>(WCAG 2.2)</em></td><td>A</td><td><strong>N/A</strong></td><td>Page/site-level help mechanism placement criterion.</td></tr>
<tr><td><strong>3.3.1 Error Identification</strong></td><td>A</td><td><strong>N/A</strong></td><td>No form validation or user input in the slider.</td></tr>
<tr><td><strong>3.3.2 Labels or Instructions</strong></td><td>A</td><td><strong>N/A</strong></td><td>No form input fields (<code>form-field-multiple-labels</code> inapplicable).</td></tr>
<tr><td><strong>3.3.3 Error Suggestion</strong></td><td>AA</td><td><strong>N/A</strong></td><td>No form input errors in the slider.</td></tr>
<tr><td><strong>3.3.4 Error Prevention (Legal, Financial, Data)</strong></td><td>AA</td><td><strong>N/A</strong></td><td>No legal, financial, or data submission in the slider.</td></tr>
<tr><td><strong>3.3.5 Help</strong></td><td>AAA</td><td><strong>N/A</strong></td><td>No form input requiring context-sensitive help.</td></tr>
<tr><td><strong>3.3.6 Error Prevention (All)</strong></td><td>AAA</td><td><strong>N/A</strong></td><td>No user data submission in the slider.</td></tr>
<tr><td><strong>3.3.7 Redundant Entry</strong> <em>(WCAG 2.2)</em></td><td>A</td><td><strong>N/A</strong></td><td>No multi-step form/process entry in the slider.</td></tr>
<tr><td><strong>3.3.8 Accessible Authentication (Minimum)</strong> <em>(WCAG 2.2)</em></td><td>AA</td><td><strong>N/A</strong></td><td>No authentication flow in the slider.</td></tr>
<tr><td><strong>3.3.9 Accessible Authentication (Enhanced)</strong> <em>(WCAG 2.2)</em></td><td>AAA</td><td><strong>N/A</strong></td><td>No authentication flow in the slider.</td></tr>
</tbody>
<tbody>
<tr><th colspan="4" scope="rowgroup">Principle 4: Robust</th></tr>
<tr><td><em>4.1.1 Parsing</em> <em>(Removed in WCAG 2.2)</em></td><td>A</td><td><em>Obsolete / Removed</em></td><td>Removed in WCAG 2.2 (<code>duplicate-id-aria</code> still passed in <code>axe-core</code>).</td></tr>
<tr><td><strong>4.1.2 Name, Role, Value</strong></td><td>A</td><td><strong>Not Met</strong></td><td>axe-core flags <code>aria-hidden-focus</code> (6 nodes) and <code>button-name</code> (1 node). ARC additionally flags <code>aria-label</code> on a generic controls container, an unnamed expand button/SVG, a focusable image without a role, and a duplicate SVG ID. These findings show that names, roles, and focus states are not consistently programmatically determinable.</td></tr>
<tr><td><strong>4.1.3 Status Messages</strong></td><td>AA</td><td><strong>Met</strong></td><td>Manual VoiceOver testing confirmed that slide changes are announced correctly.</td></tr>
</tbody>
</table>

---

## 7. Summary of WCAG 2.2 Compliance Status

| Status | Count | Criteria |
| :--- | :---: | :--- |
| **Not Met** | **12** | `1.1.1` (A), `1.3.1` (A), `1.3.6` (AAA), `1.4.5` (AA), `1.4.9` (AAA), `2.3.3` (AAA), `2.4.1` (A), `2.4.3` (A), `2.4.7` (AA), `2.4.13` (AAA), `2.5.5` (AAA), `4.1.2` (A) |
| **Met** | **26** | `1.3.2`, `1.3.3`, `1.3.4`, `1.4.1`, `1.4.3`, `1.4.6`, `1.4.10`, `1.4.11`, `1.4.13`, `2.1.1`, `2.1.2`, `2.1.3`, `2.2.3`, `2.3.1`, `2.3.2`, `2.4.6`, `2.5.1`, `2.5.2`, `2.5.6`, `2.5.7`, `2.5.8`, `3.2.1`, `3.2.2`, `3.2.4`, `3.2.5`, `4.1.3` |
| **Not Tested** | **2** | `2.4.11`, `2.4.12` |
| **N/A** | **46** | `1.4.12` (no text in the slider), `2.5.3` (no visible text labels on applicable controls), plus media, form/auth, page-level, and timing criteria not present or applicable to the audited content *(plus `4.1.1` removed in WCAG 2.2)* |

*(Counts total 86 active WCAG 2.2 criteria: 12 + 26 + 2 + 46 = 86.)*

ARC adds detail to the **Not Met** criteria `1.1.1` and `4.1.2`, including SVG semantics, prohibited ARIA, and duplicate IDs. The unnamed gallery expand button also means its purpose is not programmatically determinable, so `1.3.6` (AAA) is recorded as **Not Met**; add a descriptive accessible name to the button. Manual VoiceOver testing also found that the active slide's content, such as its image, is unavailable after a slide change; this is recorded as **Not Met** for `1.3.1`. Update the carousel so the active slide is exposed and readable in the accessibility tree. Review of the product screenshots found text rendered as pixels without equivalent text content, so `1.4.5` (AA) and `1.4.9` (AAA) are recorded as **Not Met**; the AAA criterion has no essential exception. Criterion `2.3.3` is also **Not Met**: manual testing found that slide transitions always animate and cannot be disabled with `prefers-reduced-motion` or another control. Provide the settings and configuration steps as scalable HTML text; keep the screenshots as visual supplements and give them appropriate `alt` text for `1.1.1`. Manual keyboard findings establish additional failures at `2.4.1`, `2.4.3`, `2.4.7`, and `2.4.13`; 2.4.13 fails because no focus indicator is visible, so the required area and contrast are absent. Criteria `2.4.11` and `2.4.12` remain **Not Tested**, because an invisible focus cannot be assessed to determine whether it is obscured. Manual testing found no violations for `1.3.2`, `1.3.3`, `1.3.4`, `1.4.1`, `1.4.3`, `1.4.6`, `1.4.10`, `1.4.11`, `1.4.13`, `2.1.1`, `2.1.3`, `2.4.6`, `2.5.2`, `2.5.6`, `3.2.1`, `3.2.2`, `3.2.4`, `3.2.5`, and `4.1.3`; VoiceOver correctly announces slide changes for `4.1.3`. These are recorded as **Met**. Criterion `2.5.3` is **N/A** because applicable controls have no visible text labels. Criterion `1.4.12` is **N/A** because there is no text in the slider. The 2.4.3 failure also confirms that the passing Playwright sequence covered only the gallery controls it exercised. The criteria counts are counts of success criteria, not counts of tool findings.

---

## 8. Top Remediation Priorities

1. **Repair the Skip Link (`2.4.1`):** Add the link's fragment ID to the intended destination after the gallery and verify that activation moves keyboard users there.
2. **Keep Hidden Slides Out of the Tab Order (`2.4.3`, `4.1.2` — Serious):** Use `inert` or remove descendants from the tab order while slides have `aria-hidden="true"`; restore interaction only for the active slide so focus reaches Expand and Next immediately after the visible slide.
3. **Add Visible Focus Indicators (`2.4.7`, `2.4.13`):** Provide a clear, high-contrast `:focus-visible` style for Next, Previous, and Close in the expanded gallery.
4. **Replace or Supplement Images of Text (`1.4.5`, `1.4.9`):** Present screenshot text as scalable HTML, for example as a list of options and configuration steps in the slide description or beside the gallery. Keep screenshots as visual supplements with appropriate `alt` text for `1.1.1`. If an instructional video covers the same path, ensure the configuration steps are also clearly available as text on the page.
5. **Respect Reduced Motion (`2.3.3`):** Disable or substantially reduce slide transition animation when `prefers-reduced-motion: reduce` is active, and provide a control to turn off non-essential motion.
4. **Name the Expand Control and Handle Its SVG (`4.1.2`, `1.1.1` — Critical):** Give `.gallery-slider-custom-controls-expand` an accessible name. Mark its icon decorative if the button name already communicates the action; otherwise give the SVG an accessible image name. Also name zoom controls when the modal is open.
5. **Give the Controls Container Valid Semantics (`4.1.2`):** Use a labelled `role="group"` or navigation landmark for `.gallery-slider-controls`, or remove its unsupported `aria-label`.
6. **Correct Image Keyboard Behavior (`4.1.2`):** Remove `tabindex="0"` from non-interactive images. If an image activates zoom, implement it as a named keyboard-operable control.
7. **Make Inline SVG IDs Unique (`4.1.2`):** Deduplicate `meteor-icon-kit__regular-chevron-left-s` and check other repeated IDs.
8. **Set SVG Semantics Deliberately (`1.1.1`):** Hide decorative SVGs from assistive technology; give meaningful SVG images `role="img"` and an accessible name.
