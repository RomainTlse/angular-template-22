import { expect, test } from '@playwright/test';

test.describe('Thème', () => {
  test('suit la préférence du système à la première visite', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');

    await expect(page.locator('html')).toHaveClass(/app-dark/);
    await expect(page.getByRole('button', { name: 'Activer le thème clair' })).toBeVisible();
  });

  test('mémorise le thème choisi après un rechargement', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');

    await page.getByRole('button', { name: 'Activer le thème sombre' }).click();
    await page.reload();

    await expect(page.locator('html')).toHaveClass(/app-dark/);
  });
});

test.describe('Layout mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('navigue depuis le tiroir puis place le focus sur le contenu', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('navigation', { name: 'Navigation principale' })).toBeHidden();

    await page.getByRole('button', { name: 'Ouvrir le menu' }).click();
    await page.getByRole('link', { name: 'À propos' }).click();

    await expect(page).toHaveURL('/a-propos');
    await expect(page.getByRole('link', { name: 'À propos' })).toBeHidden();
    await expect(page.getByRole('main')).toBeFocused();
  });

  test('ferme le tiroir avec Échap et rend le focus au bouton', async ({ page }) => {
    await page.goto('/');
    const opener = page.getByRole('button', { name: 'Ouvrir le menu' });

    await opener.click();
    await expect(page.getByRole('link', { name: 'À propos' })).toBeVisible();
    await page.keyboard.press('Escape');

    await expect(page.getByRole('link', { name: 'À propos' })).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('ne déborde pas horizontalement', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

    expect(overflow).toBeLessThanOrEqual(0);
  });
});
