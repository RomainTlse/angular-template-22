import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { provideTranslocoLocale, TranslocoLocaleService } from '@jsverse/transloco-locale';
import { firstValueFrom } from 'rxjs';
import { PrimeNG, providePrimeNG } from 'primeng/config';
import { vi } from 'vitest';

import { APP_LOCALE_CONFIG } from '../i18n.config';
import { translocoTestingModule } from '../../../../testing/transloco-testing';
import { Language } from './language';

describe('Language', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [translocoTestingModule()],
      providers: [providePrimeNG(), ...provideTranslocoLocale(APP_LOCALE_CONFIG)],
    });
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'fr';
  });

  it('restores a saved language and synchronizes document, PrimeNG and locale formatting', async () => {
    localStorage.setItem('app-language', 'en');
    const language = TestBed.inject(Language);
    const primeNG = TestBed.inject(PrimeNG);
    const setTranslation = vi.spyOn(primeNG, 'setTranslation');
    const transloco = TestBed.inject(TranslocoService);
    const locale = TestBed.inject(TranslocoLocaleService);

    await firstValueFrom(language.initialize());

    expect(language.activeLanguage()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(transloco.translate('navigation.home')).toBe('Home');
    expect(localStorage.getItem('app-language')).toBe('en');
    expect(setTranslation).toHaveBeenCalledWith(expect.objectContaining({ today: 'Today' }));
    expect(locale.getLocale()).toBe('en-GB');
    expect(locale.localizeNumber(1234.5, 'decimal')).toContain('.');
    expect(locale.localizeNumber(12, 'currency')).toContain('£');
    expect(
      locale.localizeDate(new Date('2025-01-02T14:05:00Z'), undefined, { timeStyle: 'short', timeZone: 'UTC' }),
    ).toContain(':');

    language.setLanguage('fr');

    expect(language.activeLanguage()).toBe('fr');
    expect(document.documentElement.lang).toBe('fr');
    expect(transloco.translate('navigation.home')).toBe('Accueil');
    expect(locale.getLocale()).toBe('fr-FR');
    expect(locale.localizeNumber(1234.5, 'decimal')).toContain(',');
    expect(locale.localizeNumber(12, 'currency')).toContain('€');
    expect(setTranslation).toHaveBeenLastCalledWith(expect.objectContaining({ today: "Aujourd'hui" }));
  });

  it('uses French when the stored language is not supported', async () => {
    localStorage.setItem('app-language', 'de');

    await firstValueFrom(TestBed.inject(Language).initialize());

    expect(TestBed.inject(TranslocoService).activeLang()).toBe('fr');
    expect(document.documentElement.lang).toBe('fr');
    expect(localStorage.getItem('app-language')).toBe('fr');
  });
});
