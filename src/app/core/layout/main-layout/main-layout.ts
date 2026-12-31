import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, type ElementRef, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { Drawer } from 'primeng/drawer';
import { TranslocoPipe } from '@jsverse/transloco';
import { filter } from 'rxjs';

import { Language } from '@core/i18n/services/language';
import { Theme } from '@core/theme/services/theme';

const toPath = (url: string): string => url.replace(/[?#].*$/, '');

@Component({
  imports: [ButtonDirective, Drawer, NgTemplateOutlet, RouterLink, RouterLinkActive, RouterOutlet, TranslocoPipe],
  selector: 'app-main-layout',
  templateUrl: './main-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayout {
  protected readonly theme = inject(Theme);
  protected readonly language = inject(Language);
  protected readonly links = [
    { path: '/', labelKey: 'navigation.home', icon: 'pi-home', exact: true },
    { path: '/a-propos', labelKey: 'navigation.about', icon: 'pi-info-circle', exact: false },
  ];
  protected readonly collapsed = signal(false);
  protected readonly drawerOpen = signal(false);

  private readonly router = inject(Router);
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');
  private readonly menuButton = viewChild.required<ElementRef<HTMLButtonElement>>('menuButton');

  constructor() {
    // `null` tant que la navigation initiale n'est pas terminée : elle ne doit pas déplacer le focus.
    let currentPath = this.router.navigated ? toPath(this.router.url) : null;

    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(({ urlAfterRedirects }) => {
        const nextPath = toPath(urlAfterRedirects);
        if (currentPath !== null && currentPath !== nextPath) {
          this.content().nativeElement.focus({ preventScroll: true });
        }
        currentPath = nextPath;
      });
  }

  protected skipToContent(event: Event): void {
    // Avec `<base href="/">`, suivre l'ancre rechargerait la page d'accueil.
    event.preventDefault();
    this.content().nativeElement.focus();
  }

  protected restoreFocus(): void {
    // Après un changement de page, le focus est déjà sur le contenu : ne pas le reprendre.
    if (document.activeElement !== this.content().nativeElement) {
      this.menuButton().nativeElement.focus();
    }
  }

  protected toggleLanguage(): void {
    this.language.setLanguage(this.language.activeLanguage() === 'fr' ? 'en' : 'fr');
  }
}
