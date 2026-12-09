# Shopware Product Slider Accessibility Audit Report (WCAG 2.2)

**Automated test date:** December 7, 2026

**Manual test period:** December 7–9, 2026
**Target URL:** [Shopware Store Product Page](https://store.shopware.com/en/xante74111331689m/last-seen-products-slider.html)  
**Target Component:** `[data-gallery-slider="true"]`  
**Test Runners:** Playwright (`chromium`, `firefox`, `webkit`) + `@axe-core/playwright`  

**Audit context and sources:** This is an ongoing, component-level WCAG 2.2 audit. Automated Playwright/axe-core tests were run on December 7, 2026. Manual testing was conducted from December 7–9, 2026, and included keyboard testing, VoiceOver, WCAG Color Contrast Checker, screen magnification, and operating the slider with mouse, keyboard, and a mobile touchscreen. ARC Toolkit findings are identified alongside related issues below. Findings from different sources may overlap; this report distinguishes their sources and does not present any single tool as a complete WCAG assessment.

---

## 1. Executive Summary

Automated Playwright/axe-core checks ran in Chromium, Firefox, and WebKit on December 7. Manual tests from December 7–9 were broader than keyboard operation: they included VoiceOver, the WCAG Color Contrast Checker for contrast criteria, screen magnification, and mouse, keyboard, and touchscreen use on a mobile device.

- **Total Run Time:** `15.0s` (`3 passed`, `3 failed`; two accessibility tests in each of three browsers).
- **Keyboard Accessibility:** Playwright checks of `Tab` / `Shift+Tab` / `Enter` across pagination dots, `Next`, and `Previous` passed in all three browser engines. Manual keyboard testing also covered the gallery and found issues with the skip link, focus order, and visible focus; see Section 2.
- **Automated axe-core Scan** failed identically across Chromium, Firefox, and WebKit due to `aria-hidden-focus` and `button-name`, affecting 7 DOM nodes. The scan explicitly enabled the WCAG 2.2 AA `target-size` rule; it reported no violation for that rule.
- **Other manual checks:** VoiceOver could not access the current slide content after a slide change, but correctly announced slide changes. WCAG Color Contrast Checker found no contrast violations in the criteria assessed. Screen magnification and mobile input testing were also included. See Section 2 for the issues found and Section 3 for the complete criterion-by-criterion assessment.
- **Overall WCAG 2.2 result:** the tested component does **not** pass this audit. Findings include unavailable active-slide content in VoiceOver, text embedded in product screenshots, animation that cannot be disabled, a broken skip link, focus-order and focus-indicator failures, undersized controls, and accessible-name/ARIA issues. This is a component-level audit, not a full-page conformance claim.

### Short keyboard test summary

| Sequence Step | Expected Behavior | Observed Active Element / Behavior | Result |
| :--- | :--- | :--- | :---: |
| **Initial Focus** | Focus first pagination dot (`.base-slider-dot`) | `button.base-slider-dot.tns-nav-active` | ✅ Pass |
| **Shift+Tab** | Move focus backward to Next button | `button.base-slider-controls-next.gallery-slider-controls-next.is-nav-next-inside.btn-generic` | ✅ Pass |
| **Enter on Next** | Advance to slide 2; Prev button becomes visible | Focus stays on Next button; Prev control becomes visible | ✅ Pass |
| **Shift+Tab to Prev** | Move focus backward to Prev button | `button.base-slider-controls-prev.gallery-slider-controls-prev.is-nav-prev-inside.btn-generic` | ✅ Pass |
| **Enter on Prev** | Return to slide 1; Prev button hides cleanly | Focus leaves hidden Prev button (`body` active; no focus trap) | ✅ Pass |

---

## 2. Accessibility Issues Found

The issues below consolidate the Playwright/axe-core, ARC Toolkit, VoiceOver, and manual keyboard findings. Related findings from different tools are grouped together, and each item lists the WCAG criteria it affects.

### 2.1 Active slide content is unavailable to VoiceOver (SC 1.3.1, A)

After changing slides, VoiceOver cannot access the current slide's content, such as its image. This means the active view's content and relationships are not properly available in the accessibility tree. Update the carousel's active-slide semantics and state so screen-reader users can reach and read the active slide after each change.

### 2.2 Hidden slides still contain focusable elements (SC 2.4.3, A; SC 4.1.2, A)

Playwright/axe-core found six focusable descendants inside inactive slides marked `aria-hidden="true"`: the video consent button and five product images with `tabindex="0"`. ARC also flagged these nodes. The images are in the tab order without an interactive role. Manual keyboard testing found that focus moves from the skip link through all slides, including hidden slides, before reaching Expand and Next.

Keep inactive slides and their descendants out of the accessibility tree and tab order together (for example, use `inert` on inactive slide containers). If an image activates zoom, expose that action as a named, keyboard-operable control. Manual keyboard testing confirmed the resulting focus order currently passes through every slide, including hidden slides, before reaching Expand and Next. After the visible slide, users should be able to reach gallery controls without tabbing through hidden slides.

### 2.3 Expand control and icons lack accessible names or semantics (SC 1.1.1, A; SC 1.3.6, AAA; SC 4.1.2, A)

The gallery expand/fullscreen button has no accessible name; axe-core reports `button-name`, and ARC reports the same control and its SVG as unnamed. ARC also flags the left/right chevron SVGs for lacking image semantics. Add a descriptive name to the expand button (for example, “Expand image gallery”). Treat decorative SVGs as hidden from assistive technology; if an SVG conveys information independently, give it image semantics and an accessible name. Zoom modal controls also appear to lack names in the DOM and should be checked when the modal is open.

### 2.4 Controls container uses an unsupported ARIA label (SC 4.1.2, A)

The `.gallery-slider-controls` generic `<div>` has `aria-label="Carousel Navigation"` without a role that supports the attribute. Give the container an appropriate semantic role, such as `role="group"` or a suitably labelled navigation landmark, or remove the label if it is unnecessary.

### 2.5 Duplicate SVG ID (SC 4.1.2, A)

ARC found duplicate `meteor-icon-kit__regular-chevron-left-s` IDs on inline SVGs. Make IDs unique or remove them if they are not needed for references.

### 2.6 Product screenshots use text as images (SC 1.4.5, AA; SC 1.4.9, AAA)

Product screenshots contain substantial small interface/settings text that can be presented as text, with no equivalent text description. This audit conservatively marks SC 1.4.5 as **Not Met**, even if the visual appearance of the Shopware UI is considered essential. SC 1.4.9 is also **Not Met** because the AAA criterion has no essential exception for images of text.

Replace or supplement the screenshot text with scalable HTML text, for example a list of options and configuration steps in the slide description or beside the gallery. Keep screenshots as visual supplements and provide an appropriate text alternative for the image itself under SC 1.1.1. If an instructional video covers the same path, make sure the configuration steps are also available as text on the page.

### 2.7 Slide transition animation cannot be disabled (SC 2.3.3, AAA)

Manual testing found that every `Next`/`Previous` activation animates the slide transition. Enabling `prefers-reduced-motion: reduce` does not disable the movement, and no other mechanism is available to turn off the animation. Respect the reduced-motion preference and provide a control for turning off non-essential motion.

### 2.8 “Skip image gallery” link does not work (SC 2.4.1, A)

The “Skip image gallery” link points to `#content-after-target-018ee0a0135271bdb1f1d9b03b29fe8e`, but no element has that ID. Add the referenced ID to the intended destination after the gallery and verify that activating the link moves keyboard users there.

### 2.9 Gallery controls have no visible keyboard focus (SC 2.4.7, AA; SC 2.4.13, AAA)

Manual keyboard review found no visible focus indicator on Next, Previous, or Close when the gallery is expanded. This fails SC 2.4.7. The absence of any indicator also means its area and contrast cannot meet SC 2.4.13. Add a visible `:focus-visible` indicator for these controls that meets both criteria.

### 2.10 Some controls are smaller than the AAA target size (SC 2.5.5, AAA)

The pagination dots measure `16×16` px and the expand button measures `42×40` px, both below the `44×44` px target size. Previous/Next controls measure `48×48` px and pass. Increase the undersized targets or provide qualifying spacing.

---

## 3. Complete WCAG 2.2 Success Criteria Assessment

> [!NOTE]
> The table below lists **all 86 active WCAG 2.2 success criteria** (plus `4.1.1 Parsing`, which was removed in WCAG 2.2).
> Statuses reflect **component-level observations** on `[data-gallery-slider="true"]` from axe-core scans, Playwright keyboard accessibility checks, ARC Toolkit, VoiceOver, WCAG Color Contrast Checker, screen magnification, mobile input checks, and DOM inspection. The automated scan selects WCAG 2.0 and 2.1 A/AA tags and the WCAG 2.2 AA tag; axe-core's `target-size` rule is enabled explicitly because it is disabled by default. This does not assess every success criterion. Manual review is still required, and this report is not a WCAG conformance claim:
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

## 4. Summary of WCAG 2.2 Compliance Status

| Status | Count | Criteria |
| :--- | :---: | :--- |
| **Not Met** | **12** | `1.1.1` (A), `1.3.1` (A), `1.3.6` (AAA), `1.4.5` (AA), `1.4.9` (AAA), `2.3.3` (AAA), `2.4.1` (A), `2.4.3` (A), `2.4.7` (AA), `2.4.13` (AAA), `2.5.5` (AAA), `4.1.2` (A) |
| **Met** | **26** | `1.3.2`, `1.3.3`, `1.3.4`, `1.4.1`, `1.4.3`, `1.4.6`, `1.4.10`, `1.4.11`, `1.4.13`, `2.1.1`, `2.1.2`, `2.1.3`, `2.2.3`, `2.3.1`, `2.3.2`, `2.4.6`, `2.5.1`, `2.5.2`, `2.5.6`, `2.5.7`, `2.5.8`, `3.2.1`, `3.2.2`, `3.2.4`, `3.2.5`, `4.1.3` |
| **Not Tested** | **2** | `2.4.11`, `2.4.12` |
| **N/A** | **46** | `1.4.12` (no text in the slider), `2.5.3` (no visible text labels on applicable controls), plus media, form/auth, page-level, and timing criteria not present or applicable to the audited content *(plus `4.1.1` removed in WCAG 2.2)* |

*(Counts total 86 active WCAG 2.2 criteria: 12 + 26 + 2 + 46 = 86.)*

ARC adds detail to the **Not Met** criteria `1.1.1` and `4.1.2`, including SVG semantics, prohibited ARIA, and duplicate IDs. The unnamed gallery expand button also means its purpose is not programmatically determinable, so `1.3.6` (AAA) is recorded as **Not Met**; add a descriptive accessible name to the button. Manual VoiceOver testing also found that the active slide's content, such as its image, is unavailable after a slide change; this is recorded as **Not Met** for `1.3.1`. Update the carousel so the active slide is exposed and readable in the accessibility tree. Review of the product screenshots found text rendered as pixels without equivalent text content, so `1.4.5` (AA) and `1.4.9` (AAA) are recorded as **Not Met**; the AAA criterion has no essential exception. Criterion `2.3.3` is also **Not Met**: manual testing found that slide transitions always animate and cannot be disabled with `prefers-reduced-motion` or another control. Provide the settings and configuration steps as scalable HTML text; keep the screenshots as visual supplements and give them appropriate `alt` text for `1.1.1`. Manual keyboard findings establish additional failures at `2.4.1`, `2.4.3`, `2.4.7`, and `2.4.13`; 2.4.13 fails because no focus indicator is visible, so the required area and contrast are absent. Criteria `2.4.11` and `2.4.12` remain **Not Tested**, because an invisible focus cannot be assessed to determine whether it is obscured. Manual testing found no violations for `1.3.2`, `1.3.3`, `1.3.4`, `1.4.1`, `1.4.3`, `1.4.6`, `1.4.10`, `1.4.11`, `1.4.13`, `2.1.1`, `2.1.3`, `2.4.6`, `2.5.2`, `2.5.6`, `3.2.1`, `3.2.2`, `3.2.4`, `3.2.5`, and `4.1.3`; VoiceOver correctly announces slide changes for `4.1.3`. These are recorded as **Met**. Criterion `2.5.3` is **N/A** because applicable controls have no visible text labels. Criterion `1.4.12` is **N/A** because there is no text in the slider. The 2.4.3 failure also confirms that the passing Playwright sequence covered only the gallery controls it exercised. The criteria counts are counts of success criteria, not counts of tool findings.

---

## 5. Top Remediation Priorities

1. **Expose the Active Slide to Screen Readers (`1.3.1`):** Update carousel state and semantics so VoiceOver and other screen readers can reach and read the active slide's content after each transition.
2. **Repair the Skip Link (`2.4.1`):** Add the link's fragment ID to the intended destination after the gallery and verify that activation moves keyboard users there.
3. **Keep Hidden Slides Out of the Tab Order (`2.4.3`, `4.1.2` — Serious):** Use `inert` or remove descendants from the tab order while slides have `aria-hidden="true"`; restore interaction only for the active slide so focus reaches Expand and Next immediately after the visible slide.
4. **Add Visible Focus Indicators (`2.4.7`, `2.4.13`):** Provide a clear, high-contrast `:focus-visible` style for Next, Previous, and Close in the expanded gallery.
5. **Replace or Supplement Images of Text (`1.4.5`, `1.4.9`):** Present screenshot text as scalable HTML, for example as a list of options and configuration steps in the slide description or beside the gallery. Keep screenshots as visual supplements with appropriate `alt` text for `1.1.1`. If an instructional video covers the same path, ensure the configuration steps are also clearly available as text on the page.
6. **Respect Reduced Motion (`2.3.3`):** Disable or substantially reduce slide transition animation when `prefers-reduced-motion: reduce` is active, and provide a control to turn off non-essential motion.
7. **Name the Expand Control and Handle Its SVG (`4.1.2`, `1.1.1`, `1.3.6` — Critical):** Give `.gallery-slider-custom-controls-expand` an accessible name. Mark its icon decorative if the button name already communicates the action; otherwise give the SVG an accessible image name. Also name zoom controls when the modal is open.
8. **Give the Controls Container Valid Semantics (`4.1.2`):** Use a labelled `role="group"` or navigation landmark for `.gallery-slider-controls`, or remove its unsupported `aria-label`.
9. **Correct Image Keyboard Behavior (`4.1.2`):** Remove `tabindex="0"` from non-interactive images. If an image activates zoom, implement it as a named keyboard-operable control.
10. **Increase Undersized Targets (`2.5.5`):** Enlarge pagination dots and Expand, or provide qualifying spacing.
11. **Make Inline SVG IDs Unique (`4.1.2`):** Deduplicate `meteor-icon-kit__regular-chevron-left-s` and check other repeated IDs.
12. **Set SVG Semantics Deliberately (`1.1.1`):** Hide decorative SVGs from assistive technology; give meaningful SVG images `role="img"` and an accessible name.
