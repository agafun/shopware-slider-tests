import { test, expect } from '@playwright/test';

test('should open page and locate slider container', async ({ page }) => {
  // Target URL
  const targetUrl = 'https://store.shopware.com/en/xante74111331689m/last-seen-products-slider.html';
  
  await page.goto(targetUrl);
  await page.waitForLoadState('domcontentloaded');

  // Locate the product slider/gallery container on the page
  // Potential selectors for Shopware sliders:
  // - '.gallery-slider-container' for product images
  // - '.product-slider' or '.cms-element-product-slider' for general product sliders
  const sliderContainer = page.locator('.gallery-slider-container, .product-slider, [data-product-slider]').first();
  
  // Verify it exists or is attached
  await expect(sliderContainer).toBeAttached();
  
  console.log('Successfully located the slider container on the page.');
});
