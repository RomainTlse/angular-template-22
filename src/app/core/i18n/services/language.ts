import { DOCUMENT } from '@angular/common';
import { computed, inject, Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import type { Translation } from 'primeng/api';
import { PrimeNG } from 'primeng/config';
import { take, tap } from 'rxjs';
import type { Observable } from 'rxjs';

import { APP_LANGUAGES, type AppLanguage } from '../i18n.config';

const LANGUAGE_STORAGE_KEY = 'app-language';

@Injectable({ providedIn: 'root' })
export class Language {
  private readonly document = inject(DOCUMENT);
  private readonly primeNG = inject(PrimeNG);
  private readonly transloco = inject(TranslocoService);

  readonly activeLanguage = computed(() => this.transloco.activeLang() as AppLanguage);

  initialize(): Observable<unknown> {
    const language = this.readSavedLanguage();
    return this.transloco.load(language).pipe(tap(() => this.activate(language)));
  }

  setLanguage(language: string): void {
    if (!this.isAppLanguage(language) || language === this.activeLanguage()) {
      return;
    }

    this.transloco
      .load(language)
      .pipe(
        take(1),
        tap(() => this.activate(language)),
      )
      .subscribe();
  }

  private activate(language: AppLanguage): void {
    this.transloco.setActiveLang(language);
    this.primeNG.setTranslation(this.transloco.translateObject<Translation>('primeng'));
    this.document.documentElement.lang = language;

    try {
      globalThis.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Language selection remains available when browser storage is disabled.
    }
  }

  private readSavedLanguage(): AppLanguage {
    try {
      const savedLanguage = globalThis.localStorage.getItem(LANGUAGE_STORAGE_KEY);
      return this.isAppLanguage(savedLanguage) ? savedLanguage : 'fr';
    } catch {
      return 'fr';
    }
  }

  private isAppLanguage(language: string | null): language is AppLanguage {
    return APP_LANGUAGES.includes(language as AppLanguage);
  }
}
