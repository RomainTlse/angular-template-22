import { expect, test } from '@playwright/test';

test.describe('Internationalisation', () => {
  test('change de langue, synchronise le titre et conserve le choix', async ({ page }) => {
    await page.goto('/');

    const switchToEnglish = page.getByRole('button', { name: 'Passer à l’anglais' });
    await expect(switchToEnglish).toHaveText('🇫🇷');
    await switchToEnglish.click();

    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1, name: 'Welcome to our application' })).toBeVisible();
    await expect(page).toHaveTitle('Home | Angular Template');
    await expect(page.getByRole('button', { name: 'Switch to French' })).toHaveText('🇬🇧');
    await expect.poll(() => page.evaluate(() => localStorage.getItem('app-language'))).toBe('en');

    await page.reload();

    await expect.poll(() => page.evaluate(() => localStorage.getItem('app-language'))).toBe('en');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1, name: 'Welcome to our application' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Switch to French' })).toHaveText('🇬🇧');

    await page.getByRole('button', { name: 'Switch to French' }).click();

    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.getByRole('heading', { level: 1, name: 'Bienvenue sur notre application' })).toBeVisible();
  });
});
