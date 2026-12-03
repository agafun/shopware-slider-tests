import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Shopware Product Slider Accessibility', () => {
  const targetUrl = 'https://store.shopware.com/en/xante74111331689m/last-seen-products-slider.html';

  test.beforeEach(async ({ page }) => {
    // Navigate to the target page
    await page.goto(targetUrl);
    await page.waitForLoadState('networkidle');

    // Dismiss the Usercentrics cookie consent banner using the precise button text/Shadow DOM locator
    const onlyNecessaryButton = page.locator('button', { hasText: 'Only necessary cookies' });
    try {
      await onlyNecessaryButton.waitFor({ state: 'visible', timeout: 5000 });
      await onlyNecessaryButton.click();
      
      // Completely remove the usercentrics root from the DOM to ensure it does not intercept focus
      await page.evaluate(() => {
        document.getElementById('usercentrics-root')?.remove();
      });

      // Wait for layout stability after the banner is dismissed
      await page.waitForTimeout(1000);
    } catch (e: any) {
      console.log('Cookie banner not dismissed or not visible:', e.message);
    }
  });

  test('Automated WCAG Scan using Axe', async ({ page }) => {
    // Locate the gallery slider container using the specified selector
    const sliderContainer = page.locator('[data-gallery-slider="true"]').first();
    await expect(sliderContainer).toBeVisible();

    // Scan specifically targeting the slider container selector to isolate findings
    const results = await new AxeBuilder({ page })
      .options({ rules: { 'target-size': { enabled: true } } })
      // Include WCAG 2.0/2.1 A/AA rules and axe-core's opt-in WCAG 2.2 AA rules.
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .include('[data-gallery-slider="true"]')
      .analyze();

    const evaluatedRules = [
      ...results.violations,
      ...results.passes,
      ...results.incomplete,
      ...results.inapplicable,
    ];
    expect(evaluatedRules.some(({ id }) => id === 'target-size')).toBe(true);

    // Log the details of the violations nicely before asserting
    if (results.violations.length > 0) {
      console.log('\n=== DETAILED WCAG VIOLATIONS FOUND BY AXE ===');
      results.violations.forEach((violation, index) => {
        console.log(`\n[Violation ${index + 1}] ID: ${violation.id} (Impact: ${violation.impact})`);
        console.log(`Description: ${violation.description}`);
        console.log(`Help: ${violation.help} (${violation.helpUrl})`);
        violation.nodes.forEach((node) => {
          console.log(`Target element HTML: ${node.html}`);
        });
      });
    }

    // Assert that there are no WCAG accessibility violations
    expect(results.violations).toEqual([]);
  });

  test('Keyboard Navigation and Focus Management', async ({ page }) => {
    const nextButton = page.locator('.gallery-slider-controls-next[data-controls="next"]').first();
    const prevButton = page.locator('.gallery-slider-controls-prev[data-controls="prev"]').first();
    const firstDot = page.locator('.base-slider-dot').first();

    // Helper to log current active element for diagnostics
    const logActiveElement = async (step: string) => {
      const activeElementInfo = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el) return 'None';
        return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${el.className ? '.' + el.className.split(' ').join('.') : ''}`;
      });
      console.log(`[Diagnostic] ${step} - Active Element: ${activeElementInfo}`);
    };

    // Verify Next button and First Dot are visible initially
    await expect(nextButton).toBeVisible();
    await expect(firstDot).toBeVisible();

    // 1. Focus the first pagination dot to establish a clear focus start point in the component
    await firstDot.focus();
    await expect(firstDot).toBeFocused();
    await page.waitForTimeout(200); // Allow focus state to settle
    await logActiveElement('After firstDot focus');

    // 2. Press Shift+Tab to move focus backwards onto the Next button
    await page.keyboard.press('Shift+Tab');
    await page.waitForTimeout(200); // Allow focus transition to complete
    await logActiveElement('After Shift+Tab from firstDot');

    // Assert that Next button is focused
    await expect(nextButton).toBeFocused();

    // 3. Click 'Next' button via keyboard (Enter)
    await page.keyboard.press('Enter');
    
    // Wait for the slide transition animation to complete and the Prev button to appear
    await page.waitForTimeout(600);
    await logActiveElement('After clicking Next button via Enter');

    // 4. Verify 'Prev' button becomes visible and focusable since we are on slide 2
    await expect(prevButton).toBeVisible();
    await page.waitForTimeout(200);

    // 5. Press Shift+Tab to move focus backwards to the 'Prev' button
    await page.keyboard.press('Shift+Tab');
    await page.waitForTimeout(200);
    await logActiveElement('After Shift+Tab to Prev button');

    // Assert that Prev button is focused
    await expect(prevButton).toBeFocused();

    // 6. Press Enter to go back to slide 1
    await page.keyboard.press('Enter');
    await page.waitForTimeout(600);
    await logActiveElement('After clicking Prev button via Enter');

    // Ensure focus is not lost or trapped after interaction
    await expect(prevButton).not.toBeFocused(); // Since it gets hidden on slide 1
    await expect(nextButton).toBeVisible();
  });
});
