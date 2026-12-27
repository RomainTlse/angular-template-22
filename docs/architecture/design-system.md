# Design system `rm-`

## Source unique

| Fichier                           | Rôle                                                        |
| --------------------------------- | ----------------------------------------------------------- |
| `src/styles/rm-tokens.css`        | Seul endroit où les couleurs sont écrites en dur            |
| `src/styles/tailwind.css`         | Expose les tokens en classes Tailwind et style les éléments |
| `src/app/core/theme/rm-preset.ts` | Branche PrimeNG (preset Aura) sur les mêmes tokens          |
| `scripts/design-tokens.test.mjs`  | Vérifie les contrastes et l'absence de couleur en dur       |

Les composants utilisent les tokens **sémantiques** (`--rm-text-primary`, `--rm-accent-primary`…), jamais les primitives (`--rm-primitive-*`) : ce sont les seuls qui changent en mode sombre.

```html
<section class="rounded-rm-card bg-rm-surface text-rm-ink shadow-rm-sm">
  <p class="text-rm-secondary">Texte secondaire</p>
</section>
```

## Couleurs et accessibilité

Les contrastes visent WCAG 2.2 AA : 4,5:1 pour le texte, 3:1 pour les bordures de champs et le focus.

| Token                 | Usage                                                            |
| --------------------- | ---------------------------------------------------------------- |
| `--rm-accent-brand`   | Vieux Rose d'identité : logo et décor, jamais pour du texte      |
| `--rm-accent-primary` | Boutons, liens et éléments actifs                                |
| `--rm-highlight-*`    | Élément sélectionné                                              |
| `--rm-border-subtle`  | Séparateurs décoratifs                                           |
| `--rm-border-control` | Bordure des champs de formulaire                                 |
| `--rm-state-*`        | Texte, bordure ou fond plein d'un état ; `-bg` pour le fond doux |

Sur un fond `--rm-bg-surface-soft`, utiliser `--rm-text-*` ou `--rm-highlight-text` plutôt que l'accent, dont le contraste y est insuffisant. Les dégradés `--rm-gradient-*` ne sont pas couverts par le test : vérifier le contraste avant d'y poser du texte.

## Typographie, formes et responsive

- Titres en Quicksand, texte en Nunito, auto-hébergées avec `@fontsource-variable` (aucun appel à Google Fonts).
- Tailles, espacements, arrondis, ombres et transitions : voir `rm-tokens.css`.
- Breakpoints : `sm` 640 px, `md` 820 px, `lg` 1080 px, `xl` 1280 px.

## Mode sombre

La classe `app-dark` posée sur `<html>` active le thème sombre pour les tokens, Tailwind (`dark:`) et PrimeNG. Le bouton de bascule reste à créer avec le layout.

## PrimeNG et composants `rm-`

- Personnaliser PrimeNG dans `rm-preset.ts`, pas par surcharge de ses classes CSS.
- Ne pas ré-encapsuler un composant PrimeNG sans comportement propre à ajouter.
- Les composants personnalisés utilisent le sélecteur `rm-` et des fichiers sans suffixe.
- Les variantes `outlined`, `text` et `link` des boutons de sévérité gardent encore les couleurs d'Aura.
