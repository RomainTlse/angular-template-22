import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { providePrimeNG } from 'primeng/config';

import { translocoTestingModule } from '../../../../testing/transloco-testing';
import { MainLayout } from './main-layout';

@Component({ template: '' })
class Page {}

const render = async (url: string) => {
  const harness = await RouterTestingHarness.create(url);
  await harness.fixture.whenStable();
  const root = harness.fixture.nativeElement as HTMLElement;
  // Le focus n'est observable que sur un élément rattaché au document.
  document.body.append(root);
  return { harness, root };
};

const button = (root: HTMLElement, label: string) =>
  root.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`);

const configureMainLayoutTest = () =>
  TestBed.configureTestingModule({
    imports: [translocoTestingModule()],
    providers: [
      providePrimeNG(),
      provideRouter([
        {
          path: '',
          component: MainLayout,
          children: [
            { path: '', component: Page },
            { path: 'a-propos', component: Page },
          ],
        },
      ]),
    ],
  });

const resetMainLayoutTest = () => {
  document.body.replaceChildren();
  document.documentElement.classList.remove('app-dark');
  document.documentElement.lang = 'fr';
  localStorage.clear();
};

describe('MainLayout', () => {
  beforeEach(configureMainLayoutTest);
  afterEach(resetMainLayoutTest);

  it('marks only the active link as the current page', async () => {
    const { root } = await render('/a-propos');

    const current = root.querySelectorAll('nav [aria-current="page"]');

    expect(current).toHaveLength(1);
    expect(current[0]?.textContent.trim()).toBe('À propos');
  });

  it('does not move the focus on the initial navigation', async () => {
    const { root } = await render('/');

    expect(document.activeElement).not.toBe(root.querySelector('main'));
  });

  it('moves the focus to the content after a page change', async () => {
    const { harness, root } = await render('/');

    await harness.navigateByUrl('/a-propos');

    expect(document.activeElement).toBe(root.querySelector('main'));
  });

  it('keeps the focus when only the query string changes', async () => {
    const { harness, root } = await render('/');

    await harness.navigateByUrl('/?filtre=1');

    expect(document.activeElement).not.toBe(root.querySelector('main'));
  });

  describe('header and menu controls', () => {
    it('switches between the light and dark themes', async () => {
      const { harness, root } = await render('/');

      button(root, 'Activer le thème sombre')?.click();
      await harness.fixture.whenStable();

      expect(document.documentElement.classList.contains('app-dark')).toBe(true);
      expect(button(root, 'Activer le thème clair')).not.toBeNull();
    });

    it('collapses the sidebar while keeping the link names', async () => {
      const { harness, root } = await render('/');
      const toggle = button(root, 'Réduire le menu');

      toggle?.click();
      await harness.fixture.whenStable();

      expect(toggle?.getAttribute('aria-expanded')).toBe('false');
      expect(toggle?.getAttribute('aria-label')).toBe('Déployer le menu');
      expect(root.querySelector('nav a[title="À propos"] .sr-only')?.textContent.trim()).toBe('À propos');
    });

    it('opens the mobile menu and closes it after choosing a page', async () => {
      const { harness, root } = await render('/');
      const opener = button(root, 'Ouvrir le menu');

      opener?.click();
      await harness.fixture.whenStable();

      expect(opener?.getAttribute('aria-expanded')).toBe('true');
      const link = document.querySelector<HTMLAnchorElement>('.p-drawer a[href="/a-propos"]');
      expect(link).not.toBeNull();

      link?.click();
      await harness.fixture.whenStable();

      expect(opener?.getAttribute('aria-expanded')).toBe('false');
    });
  });
});

describe('MainLayout skip link', () => {
  beforeEach(configureMainLayoutTest);
  afterEach(resetMainLayoutTest);

  it('focuses the content without navigating', async () => {
    const { root } = await render('/a-propos');
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });

    root.querySelector('.layout__skip-link')?.dispatchEvent(click);

    expect(click.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(root.querySelector('main'));
  });
});
