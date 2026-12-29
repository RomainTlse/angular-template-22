import { ChangeDetectionStrategy, Component } from '@angular/core';

import preview from '../.storybook/preview';

/** Aperçu des tokens sémantiques ; les couleurs viennent toutes de `rm-tokens.css`. */
@Component({
  selector: 'rm-storybook-token-palette',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="min-h-screen bg-rm-page p-6 text-rm-ink">
      <h1>Fondations de la charte rm-</h1>
      <p class="text-rm-secondary">Les valeurs changent avec le thème clair ou sombre.</p>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        @for (token of tokens; track token.variable) {
          <article class="rounded-rm-card bg-rm-surface p-4 shadow-rm-sm">
            <div class="mb-3 h-16 rounded-rm-sm" [style.background]="'var(' + token.variable + ')'"></div>
            <h2 class="text-base">{{ token.label }}</h2>
            <code class="text-rm-secondary">{{ token.variable }}</code>
          </article>
        }
      </div>
    </main>
  `,
})
class TokenPalette {
  protected readonly tokens = [
    { label: 'Action principale', variable: '--rm-accent-primary' },
    { label: 'Identité de marque', variable: '--rm-accent-brand' },
    { label: 'Fond de page', variable: '--rm-bg-page' },
    { label: 'Surface', variable: '--rm-bg-surface' },
    { label: 'Texte principal', variable: '--rm-text-primary' },
    { label: 'Texte secondaire', variable: '--rm-text-secondary' },
    { label: 'Succès', variable: '--rm-state-success' },
    { label: 'Avertissement', variable: '--rm-state-warning' },
    { label: 'Erreur', variable: '--rm-state-danger' },
    { label: 'Information', variable: '--rm-state-info' },
  ];
}

const meta = preview.meta({
  title: 'Fondations/Palette et tokens',
  component: TokenPalette,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Les aperçus utilisent les tokens sémantiques centralisés dans `src/styles/rm-tokens.css`.',
      },
    },
  },
});

export const Palette = meta.story({});
