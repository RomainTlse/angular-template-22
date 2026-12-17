# Contribuer à Angular Template v22

Ce guide définit les conventions de travail pour garder un code Angular cohérent et des Pull Requests faciles à relire.

## Préparer l'environnement

Utiliser Node.js 24 et npm 11.13.0, puis :

```bash
npm ci
npm start
```

Le script `prepare` installe les hooks Husky lors de l'installation des dépendances.

## Organisation du code

- Placer les fonctionnalités métier dans `src/app/features/<fonctionnalité>/`.
- Réserver `src/app/core/` aux préoccupations transverses et au layout global.
- Placer les éléments réellement réutilisables dans `src/app/shared/`.
- Colocaliser les tests unitaires avec le code (`*.spec.ts`).
- Éviter d'ajouter prématurément du code dans les dossiers encore vides.

Suivre les conventions Angular du projet et les règles effectives d'`eslint.config.mjs`.

## Styles Sass et convention BEM

Les styles de composants utilisent actuellement des fichiers `.sass`. Les classes CSS personnalisées suivent BEM :

```sass
.user-card
  display: flex

  &__title
    font-weight: 600

  &--compact
    padding: .5rem
```

Exemples : `.user-card`, `.user-card__title`, `.user-card--compact`. La règle effective se trouve dans `stylelint.config.mjs`.

Vérifier les styles :

```bash
npm run lint:styles
```

## Workflow Git

1. Partir d'un `develop` à jour.
2. Créer une branche dédiée à un changement cohérent.
3. Effectuer des commits petits et explicites.
4. Pousser la branche et ouvrir une PR vers `develop`.
5. Attendre les contrôles requis par les rulesets et la revue avant de fusionner.

Exemple :

```bash
git switch develop
git pull origin develop
git switch -c feat/example
# Effectuer les modifications
git add src/
npm run commit
git push -u origin feat/example
```

Les noms de branches (`feat/`, `fix/`, `chore/`, `docs/`, `ci/`) sont des exemples de convention de travail, pas une validation automatisée affirmée ici. Les protections GitHub de `main` et `develop` font autorité.

## Conventions de commit

Le projet utilise **Conventional Commits**.

### Format

```text
type(scope): description
```

### Types utilisés

| Type       | Description                    |
| ---------- | ------------------------------ |
| `feat`     | Nouvelle fonctionnalité        |
| `fix`      | Correction de bug              |
| `refactor` | Refactorisation                |
| `perf`     | Amélioration des performances  |
| `test`     | Ajout ou modification de tests |
| `docs`     | Documentation                  |
| `style`    | Formatage du code              |
| `build`    | Build et dépendances           |
| `ci`       | CI/CD                          |
| `chore`    | Maintenance                    |
| `revert`   | Annulation d'un commit         |

La liste réellement acceptée est celle de `commitlint.config.cjs`.

### Créer un commit

Indexer les fichiers concernés, puis lancer l'assistant :

```bash
git add .
npm run commit
```

`czg` permet de choisir le type, le scope et la description. Vérifier les fichiers indexés avant d'utiliser `git add .`.

Exemples :

```text
feat(auth): add login page
fix(layout): correct responsive sidebar
refactor(store): simplify state management
chore(deps): update dependencies
```

Règles :

- Utiliser un type Conventional Commits autorisé.
- Rédiger une description courte et explicite.
- Privilégier un scope correspondant à la fonctionnalité.
- Signaler les changements incompatibles avec `!` ou une note `BREAKING CHANGE`.
- Ne pas contourner les hooks Git.

## Validation automatique locale

| Hook         | Contrôle                                   |
| ------------ | ------------------------------------------ |
| `pre-commit` | `lint-staged` sur les fichiers indexés     |
| `commit-msg` | Commitlint sur le message                  |
| `pre-push`   | `npm run typecheck` puis `npm run test:ci` |

`lint-staged` applique :

- ESLint `--fix` et Prettier aux fichiers `ts`, `js`, `mjs`, `cjs`, `html`.
- Stylelint `--fix` et Prettier aux fichiers `scss`, `css`, `sass`.
- Prettier aux fichiers `json`, `md`, `yml`, `yaml`.

Les corrections automatiques peuvent modifier les fichiers indexés : relire le diff après un commit si nécessaire.

## Vérifications avant une Pull Request

```bash
npm run format:check
npm run lint
npm run lint:styles
npm run knip
npm run typecheck
npm run test:coverage
npm run build:prod
```

Pour les changements qui affectent les parcours utilisateur :

```bash
npm run test:e2e
```

Les tests Playwright peuvent nécessiter l'installation préalable des navigateurs via `npx playwright install`. Ne pas corriger un échec en désactivant un contrôle sans en expliquer la cause.

## Pull Requests

Une PR doit :

- Cibler `develop` pour les développements courants.
- Décrire le problème, la solution et les impacts éventuels.
- Mentionner les tests réalisés et les points restant à vérifier.
- Éviter de mélanger refactorisation générale et correctif ciblé.
- Attendre la réussite des contrôles GitHub Actions requis et la revue prévue par les rulesets.

Les workflows disponibles couvrent la qualité, Playwright, les audits de sécurité, Gitleaks et les releases. Leurs conditions d'exécution exactes sont définies dans `.github/workflows/`.

## Dépendances et sécurité

- Utiliser `npm ci` pour une installation reproductible.
- Commiter `package-lock.json` avec les changements de dépendances.
- Examiner les PR Dependabot, particulièrement les mises à jour majeures Angular et TypeScript.
- Ne jamais commiter de secrets, jetons ou identifiants.
- Exécuter `npm run audit` pour les dépendances de production, et `npm run audit:full` si un contrôle complet est nécessaire.

## Documentation

Mettre à jour `README.md` pour tout changement d'installation, d'architecture ou de commande, et ce fichier pour toute évolution des conventions d'équipe.
