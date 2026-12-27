import { DOCUMENT, inject, Injectable, signal } from '@angular/core';

// La classe et la clé sont aussi utilisées par le script d'initialisation de `index.html`.
const DARK_CLASS = 'app-dark';
const STORAGE_KEY = 'rm-theme';

@Injectable({ providedIn: 'root' })
export class Theme {
  private readonly root = inject(DOCUMENT).documentElement;
  // La classe est posée avant le démarrage de l'application, pour éviter un flash clair.
  private readonly dark = signal(this.root.classList.contains(DARK_CLASS));

  readonly isDark = this.dark.asReadonly();

  toggle(): void {
    const dark = !this.dark();
    this.root.classList.toggle(DARK_CLASS, dark);
    this.dark.set(dark);
    this.remember(dark ? 'dark' : 'light');
  }

  private remember(mode: 'dark' | 'light'): void {
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Stockage bloqué par le navigateur : le choix reste valable jusqu'au rechargement.
    }
  }
}
