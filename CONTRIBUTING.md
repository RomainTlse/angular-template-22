# Contribuer à Angular Template v22

Ce guide définit les conventions de développement pour conserver un code Angular cohérent, testable et des Pull Requests faciles à relire.

## Préparer l'environnement

Utiliser Node.js 24 et npm 11 (version déclarée : `11.13.0`) :

```bash
npm ci
npm start
```

Le script `prepare` installe les hooks Husky.

## Organisation du code

- Placer les fonctionnalités métier dans `src/app/features/<fonctionnalité>/`.
- Réserver `src/app/core/` aux préoccupations transverses et au layout global.
- Placer les éléments réutilisables dans `src/app/shared/`.
- Colocaliser les tests unitaires (`*.spec.ts`).
- Ne pas remplir prématurément les dossiers réservés à de futures fonctionnalités.

Les règles Angular et TypeScript effectives se trouvent dans `eslint.config.mjs` et les `tsconfig*.json`.

## Styles Sass et convention BEM

Les composants utilisent des fichiers `.sass`. Les classes CSS personnalisées suivent BEM :

```sass
.user-card
  display: flex

  &__title
    font-weight: 600

  &--compact
    padding: .5rem
```

Exemples : `.user-card`, `.user-card__title`, `.user-card--compact`. La règle effective est définie dans `stylelint.config.mjs`.

```bash
npm run lint:styles
```

## Workflow Git

1. Partir de `develop` à jour.
2. Créer une branche dédiée à un changement cohérent.
3. Réaliser des commits petits et explicites.
4. Pousser la branche et ouvrir une PR vers `develop`.
5. Attendre la revue et les contrôles obligatoires avant fusion.
6. Les versions officielles passent ensuite de `develop` à `main`.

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

Préfixes habituels : `feat/`, `fix/`, `chore/`, `docs/`, `ci/`, `test/`. Les rulesets GitHub font autorité sur les règles de fusion. **Rebase and merge** est privilégié lorsque possible ; **Squash and merge** reste autorisé.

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

La configuration effective est dans `commitlint.config.cjs`.

### Créer un commit

```bash
git add .
npm run commit
```

Vérifier les fichiers indexés avant `git add .`. L'assistant `czg` permet de choisir type, scope et description.

Exemples :

```text
feat(auth): add login page
fix(layout): correct responsive sidebar
refactor(store): simplify state management
chore(deps): update dependencies
```

Règles :

- Choisir un type autorisé et une description courte et explicite.
- Utiliser un scope lié à la fonctionnalité lorsque pertinent.
- Signaler les changements incompatibles par `!` ou `BREAKING CHANGE`.
- Ne pas contourner les hooks Git.

## Validation automatique locale

| Hook         | Contrôle                                   |
| ------------ | ------------------------------------------ |
| `pre-commit` | `lint-staged` sur les fichiers indexés     |
| `commit-msg` | Commitlint sur le message                  |
| `pre-push`   | `npm run typecheck` puis `npm run test:ci` |

`lint-staged` applique :

- ESLint `--fix` puis Prettier sur TS, JS, MJS, CJS et HTML.
- Stylelint `--fix` puis Prettier sur SCSS, CSS et Sass.
- Prettier sur JSON, Markdown et YAML.

Les corrections automatiques peuvent modifier les fichiers : relire le diff.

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

Pour les changements touchant les parcours utilisateur :

```bash
npx playwright install
npm run test:e2e
```

### Couverture Vitest

Vitest 5.1.2 et `@vitest/coverage-v8` 5.1.2 sont utilisés ensemble. `angular.json` impose les seuils globaux suivants : **80 %** pour statements, branches, functions et lines. Les rapports sont disponibles dans `coverage/angular-template-v22/` et publiés comme artefacts CI. Une couverture insuffisante fait échouer la CI.

Les tests métier (services, Guards, Interceptors, Signals, composants et parcours critiques) doivent être ajoutés au fur et à mesure des fonctionnalités.

## Pull Requests

Une PR doit :

- Cibler `develop` pour les développements courants.
- Décrire le problème, la solution et les impacts éventuels.
- Indiquer les vérifications réalisées.
- Éviter de mélanger un correctif ciblé et une refactorisation générale.
- Attendre les contrôles GitHub Actions et la revue prévus par les rulesets.

Les workflows qualité, Playwright et Gitleaks contrôlent les contributions. Le workflow de release est manuel et réservé à `main`.

## Mise à jour des dépendances

Dependabot propose les mises à jour npm et GitHub Actions vers `develop`.

- Vérifier les contraintes de compatibilité avant une mise à jour majeure.
- Ne pas fusionner une PR dont les contrôles échouent.
- Mettre à jour ensemble les dépendances fortement couplées (ex. Vitest et Coverage V8).
- Commiter `package-lock.json` avec les changements de dépendances.
- Éviter `npm audit fix --force` sans analyse préalable des changements proposés.

### Versions et contraintes actuellement retenues

| Composant        | Version ou contrainte                |
| ---------------- | ------------------------------------ |
| Angular          | 22                                   |
| Node.js          | 24                                   |
| TypeScript       | 6.0.x (`>=6.0 <6.1` pour Angular 22) |
| Vitest           | 5.1.2                                |
| Coverage V8      | 5.1.2                                |
| Semantic Release | 25                                   |

Les migrations **TypeScript 7** et **Semantic Release 26** sont reportées en raison de leurs incompatibilités avec l'environnement retenu.

## Sécurité

- Ne jamais commiter de secrets, tokens, mots de passe ou clés privées.
- Gitleaks analyse les contributions dans GitHub Actions.
- `npm run audit` vérifie les dépendances de production et bloque sur les vulnérabilités élevées ou critiques.
- `npm run audit:full` vérifie aussi les dépendances de développement ; un audit hebdomadaire produit un rapport JSON.
- Les vulnérabilités transitives connues de la chaîne Semantic Release → npm restent sous surveillance. Elles ne sont pas corrigées par le simple fait que l'audit de production soit vert.

En cas de fuite d'un vrai secret : le révoquer ou le renouveler immédiatement, puis corriger le dépôt et évaluer l'exposition dans l'historique Git.

## Publication des versions

Les développements sont intégrés dans `develop` et les releases officielles partent de `main`.

1. Ouvrir une PR `develop` vers `main`.
2. Attendre les contrôles GitHub Actions et fusionner.
3. Vérifier les workflows qualité et Playwright sur le dernier commit de `main`.
4. Dans **GitHub Actions → Semantic Release**, lancer `workflow_dispatch` sur `main` avec `dry_run = true`.
5. Examiner la version calculée et les release notes.
6. Relancer manuellement avec `dry_run = false` pour publier.
7. Vérifier le tag `vX.Y.Z` et la GitHub Release.

Conventional Commits pilote SemVer : `fix` → PATCH, `feat` → MINOR, changement incompatible → MAJOR. Aucune publication npm ni aucun déploiement automatique ne sont configurés.

**Première release publiée : `v1.0.0`.**

## Documentation

Mettre à jour [README.md](README.md) pour tout changement d'installation, d'architecture ou de commande, et ce guide pour toute évolution des conventions d'équipe.
