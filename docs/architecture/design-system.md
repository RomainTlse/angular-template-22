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

La classe `app-dark` posée sur `<html>` active le thème sombre pour les tokens, Tailwind (`dark:`) et PrimeNG.

- Un script de `index.html` applique le thème avant le premier affichage : choix mémorisé, sinon préférence du système (relue à chaque chargement).
- Le bouton de l'en-tête bascule le thème avec le service `Theme` (`core/theme/services/theme.ts`), qui mémorise le choix sous la clé `rm-theme` de `localStorage`.
- Une politique CSP qui interdit les scripts en ligne doit autoriser ce script.

## Layout

`MainLayout` fournit l'en-tête, le menu latéral et la zone de contenu (largeur limitée à `--rm-container-max`). Aucun pied de page n'est prévu.

- À partir de `md` (820 px) : menu de 260 px, réductible à 78 px avec les icônes seules.
- En dessous : menu dans un tiroir PrimeNG (`p-drawer`), fermé par Échap, le bouton de fermeture ou le choix d'une page.
- Les entrées du menu, avec leur icône, sont déclarées dans `links` (`main-layout.ts`).

## Icônes

PrimeIcons (`<i class="pi pi-home" aria-hidden="true"></i>`). Une icône seule dans un bouton exige un `aria-label` sur le bouton. Rester sur la version 7, sous licence MIT : la version 8 change de licence.

## PrimeNG et composants `rm-`

- Personnaliser PrimeNG dans `rm-preset.ts`, pas par surcharge de ses classes CSS.
- Ne pas ré-encapsuler un composant PrimeNG sans comportement propre à ajouter.
- Les composants personnalisés utilisent le sélecteur `rm-` et des fichiers sans suffixe.
- Les contrôles partagés de formulaire `rm-` ajoutent la liaison Signal Forms, le label, les descriptions et les erreurs accessibles ; voir [les conventions de formulaires](forms.md).

## États des composants

PrimeNG les fournit avec les tokens du thème : ne pas les redéfinir dans les composants.

| État       | Usage                                                                |
| ---------- | -------------------------------------------------------------------- |
| Survol     | Automatique                                                          |
| Focus      | Contour de 3 px en `--rm-border-focus`, ne jamais le supprimer       |
| Désactivé  | Attribut `disabled` ; le contraste réduit est admis par WCAG         |
| Invalide   | `[invalid]` sur le champ, avec un message d'erreur lié               |
| Chargement | `[loading]` sur `p-button` et `p-table`, pour éviter un double envoi |

La couleur seule ne signale jamais une erreur :

```html
<input pInputText id="email" [invalid]="isInvalid" [attr.aria-invalid]="isInvalid" aria-describedby="email-error" />
@if (isInvalid) {
<small id="email-error" class="text-rm-danger">Saisissez une adresse e-mail.</small>
}
```

Les sévérités `secondary`, `success`, `info`, `warn` et `danger` suivent le thème. Ne pas utiliser `help`, dont le violet n'appartient pas à la charte.

## Documentation interactive avec Storybook

Lancer Storybook avec `npm run storybook` (port `6006`) ou générer son site statique avec `npm run build-storybook`. Les fichiers Storybook sont rangés dans `stories/`, en dehors de `src/`, pour ne pas inclure les exemples dans le build applicatif.

- Les histoires réutilisent `src/styles/tailwind.css`, les polices, PrimeIcons et le preset `RmPreset` : elles reflètent donc le thème de l'application.
- Le sélecteur de thème de la barre d'outils permet de vérifier les modes clair et sombre.
- L'addon d'accessibilité signale certains problèmes automatisables ; il ne remplace pas la vérification manuelle du clavier, du focus et des lecteurs d'écran.
- Documenter et composer directement les composants PrimeNG. Créer un composant `rm-` seulement s'il apporte un comportement ou une règle de composition réutilisable ; ne pas créer un simple doublon visuel.
- Ajouter une histoire `autodocs` par composant réutilisable, avec des exemples d'états et des descriptions concises. Les exemples de fondations documentent les tokens sans redéfinir leurs valeurs.
