import { expect, test } from '@playwright/test';

test('landing page exposes WazuQuest entry points', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'WazuQuest' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Start learning' })).toBeVisible();
});
