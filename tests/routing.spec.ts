import { expect, test } from '@playwright/test';

test.describe('Routing', () => {
  test('ouvre et recharge directement une route chargée à la demande', async ({ page }) => {
    await page.goto('/a-propos');
    await page.reload();

    await expect(page).toHaveURL('/a-propos');
    await expect(page).toHaveTitle('À propos | Angular Template');
    await expect(page.getByRole('heading', { level: 1, name: 'À propos' })).toBeVisible();
  });

  test('affiche la page 404 sans changer l’adresse', async ({ page }) => {
    await page.goto('/inconnue');

    await expect(page).toHaveURL('/inconnue');
    await expect(page.getByRole('heading', { level: 1, name: 'Page introuvable' })).toBeVisible();

    await page.getByRole('link', { name: 'Retourner à l’accueil' }).click();
    await expect(page).toHaveURL('/');
  });

  test('met à jour le titre et le focus à la navigation', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('Accueil | Angular Template');

    await page.getByRole('link', { name: 'À propos' }).click();

    await expect(page).toHaveTitle('À propos | Angular Template');
    await expect(page.getByRole('main')).toBeFocused();
  });
});
