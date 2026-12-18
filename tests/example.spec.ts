import { test, expect } from '@playwright/test';

test('playwright fonctionne', async ({ page }) => {
  await page.setContent('<h1>Pealer</h1>');
  await expect(page.getByRole('heading', { name: 'Pealer' })).toBeVisible();
});
