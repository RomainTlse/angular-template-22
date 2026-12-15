import { expect, test } from '@playwright/test';

test.describe('Page d’accueil', () => {
  test('doit afficher la page d’accueil', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL('/');

    await expect(
      page.getByRole('heading', {
        name: 'Bienvenue sur notre application',
      }),
    ).toBeVisible();
  });
});
