import { expect, test } from '@playwright/test';

test('navigation, all five palettes, and Signals rating work', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Signals' })).toHaveAttribute('href', 'signals.html');
  const palettes = ['#050805', '#0a0a05', '#06110a', '#000', '#101208'];
  for (const [index, background] of palettes.entries()) {
    const value = String(index + 1);
    await page.getByLabel('Color palette').selectOption(value);
    await expect(page.locator('html')).toHaveAttribute('data-theme', value);
    await expect(page.locator('html')).toHaveCSS('--bg', background);
  }

  await page.goto('/signals.html');
  await page.getByRole('radio', { name: '4 stars' }).click();
  await expect(page.locator('.rating-status')).toContainText('Saved locally: 4 of 5 stars.');
  await expect(page.getByRole('radio', { name: '4 stars' })).toHaveAttribute('aria-checked', 'true');
});
