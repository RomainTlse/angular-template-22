import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { MainLayout } from './main-layout';

@Component({ template: '' })
class Page {}

describe('MainLayout', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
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
  });

  const render = async (url: string) => {
    const harness = await RouterTestingHarness.create(url);
    await harness.fixture.whenStable();
    const root = harness.fixture.nativeElement as HTMLElement;
    // Le focus n'est observable que sur un élément rattaché au document.
    document.body.append(root);
    return { harness, root };
  };

  afterEach(() => {
    document.body.replaceChildren();
  });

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

  it('focuses the content from the skip link without navigating', async () => {
    const { root } = await render('/a-propos');
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });

    root.querySelector('.layout__skip-link')?.dispatchEvent(click);

    expect(click.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(root.querySelector('main'));
  });
});
