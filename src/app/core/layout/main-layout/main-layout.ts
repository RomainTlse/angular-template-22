import { ChangeDetectionStrategy, Component, type ElementRef, inject, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';

const toPath = (url: string): string => url.replace(/[?#].*$/, '');

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-main-layout',
  styleUrl: './main-layout.sass',
  templateUrl: './main-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayout {
  private readonly router = inject(Router);
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');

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
}
