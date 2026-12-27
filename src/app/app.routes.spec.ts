import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, TitleStrategy } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from './app.routes';
import { AppTitleStrategy } from '@core/routing/services/app-title-strategy';

describe('Application routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), { provide: TitleStrategy, useClass: AppTitleStrategy }],
    });
  });

  const visit = async (url: string) => {
    const harness = await RouterTestingHarness.create(url);
    await harness.fixture.whenStable();
    return harness;
  };

  const heading = (harness: RouterTestingHarness) => harness.routeNativeElement?.querySelector('h1')?.textContent;

  it.each([
    ['/', 'Bienvenue sur notre application', 'Accueil | Angular Template'],
    ['/a-propos', 'À propos', 'À propos | Angular Template'],
    ['/inconnue', 'Page introuvable', 'Page introuvable | Angular Template'],
    ['/a-propos/inconnue', 'Page introuvable', 'Page introuvable | Angular Template'],
  ])('renders %s with its heading and title', async (url, expectedHeading, expectedTitle) => {
    const harness = await visit(url);

    expect(heading(harness)).toContain(expectedHeading);
    expect(TestBed.inject(Title).getTitle()).toBe(expectedTitle);
  });

  it('keeps the unknown URL instead of redirecting', async () => {
    await visit('/inconnue');

    expect(TestBed.inject(Location).path()).toBe('/inconnue');
  });

  it('redirects the /home alias to the root', async () => {
    await visit('/home');

    expect(TestBed.inject(Location).path()).toBe('');
  });

  it('updates the title on each navigation', async () => {
    const harness = await visit('/');

    await harness.navigateByUrl('/a-propos');

    expect(TestBed.inject(Title).getTitle()).toBe('À propos | Angular Template');
  });
});
