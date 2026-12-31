import axe from 'axe-core';
import { expect, type Page, test } from '@playwright/test';

const routes = [
  { path: '/', name: 'Accueil' },
  { path: '/a-propos', name: 'À propos' },
  { path: '/route-inconnue', name: '404' },
];

const viewports = [
  { name: 'mobile étroit', width: 320, height: 740 },
  { name: 'mobile courant', width: 390, height: 844 },
  { name: 'mobile paysage', width: 667, height: 375 },
  { name: 'tablette', width: 768, height: 1024 },
  { name: 'juste sous le breakpoint desktop', width: 819, height: 900 },
  { name: 'au breakpoint desktop', width: 820, height: 900 },
  { name: 'desktop', width: 1024, height: 768 },
  { name: 'grand desktop', width: 1440, height: 900 },
];

const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

type AxeWindow = Window & {
  axe: {
    run: (
      context: Document,
      options: { runOnly: { type: 'tag'; values: string[] } },
    ) => Promise<{
      violations: {
        id: string;
        impact: string | null;
        help: string;
        nodes: { target: string[]; failureSummary: string | null }[];
      }[];
    }>;
  };
};

async function findAccessibilityViolations(page: Page) {
  await page.addScriptTag({ content: axe.source });

  return page.evaluate(async (tags) => {
    const { violations } = await (window as unknown as AxeWindow).axe.run(document, {
      runOnly: { type: 'tag', values: ['best-practice', ...tags] },
    });

    return violations.map(({ id, impact, help, nodes }) => ({
      id,
      impact,
      help,
      nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
    }));
  }, wcagTags);
}

test.describe('Audit responsive', () => {
  for (const viewport of viewports) {
    test(`${viewport.name} (${viewport.width} × ${viewport.height})`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });

      for (const route of routes) {
        await page.goto(route.path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await expect(page.getByRole('main')).toBeVisible();

        const dimensions = await page.evaluate(() => ({
          viewport: document.documentElement.clientWidth,
          content: document.documentElement.scrollWidth,
        }));
        expect(dimensions.content, `${route.name}: ${JSON.stringify(dimensions)}`).toBeLessThanOrEqual(
          dimensions.viewport,
        );

        const isMobile = viewport.width < 820;
        if (isMobile) {
          await expect(page.getByRole('button', { name: 'Ouvrir le menu' })).toBeVisible();
          await expect(page.locator('#main-navigation')).toBeHidden();
        } else {
          await expect(page.getByRole('button', { name: 'Ouvrir le menu' })).toBeHidden();
          await expect(page.locator('#main-navigation')).toBeVisible();
        }
      }
    });
  }
});

test.describe('Audit axe des pages', () => {
  for (const route of routes) {
    for (const colorScheme of ['light', 'dark'] as const) {
      test(`${route.name} — thème ${colorScheme}`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(route.path);
        await expect(page.getByRole('main')).toBeVisible();
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

        const violations = await findAccessibilityViolations(page);

        expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
      });
    }
  }

  test('tiroir mobile ouvert', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.getByRole('main')).toBeVisible();
    await page.getByRole('button', { name: 'Ouvrir le menu' }).click();

    const violations = await findAccessibilityViolations(page);

    expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
  });
});

test('la navigation mobile fonctionne au clavier', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('main')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Aller au contenu' })).toBeFocused();
  await page.keyboard.press('Tab');

  const menuButton = page.getByRole('button', { name: 'Ouvrir le menu' });
  await expect(menuButton).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('link', { name: 'À propos' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menuButton).toBeFocused();
});
