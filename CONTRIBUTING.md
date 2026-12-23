# Contribuer à Angular Template v22

Ce guide définit les conventions de développement pour conserver un code Angular cohérent, testable et un historique Git linéaire, sans Pull Requests.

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

1. Mettre `develop` à jour et créer une branche dédiée à un changement cohérent.
2. Réaliser des commits petits et explicites.
3. Avant l'intégration, rebaser la branche de travail sur le dernier `develop`.
4. Lancer les vérifications locales, puis intégrer avec `--ff-only` et pousser directement sur `develop`.
5. Les versions officielles sont promues de `develop` vers `main` par fast-forward.

Exemple :

```bash
git fetch origin
git switch develop
git pull --ff-only origin develop
git switch -c feat/example
# Effectuer les modifications
git add src/
npm run commit
git fetch origin
git rebase origin/develop
# En cas de conflit : résoudre, git add <fichier>, puis git rebase --continue
# Lancer les vérifications locales (voir la section dédiée)
git switch develop
git pull --ff-only origin develop
git merge --ff-only feat/example
git push origin develop
```

Préfixes habituels : `feat/`, `fix/`, `chore/`, `docs/`, `ci/`, `test/`. Si `git merge --ff-only` échoue ou si le push est rejeté parce que `develop` a avancé, récupérer le dernier `develop`, rebaser la branche de travail à nouveau, relancer les vérifications et réessayer. Ne pas forcer le push sur une branche partagée.

Les rulesets GitHub doivent autoriser les pushes directs des mainteneurs et ne pas exiger de Pull Request. Les contrôles CI s'exécutent après le push : ils signalent un problème mais ne peuvent pas empêcher l'intégration préalable du commit.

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

| Hook         | Contrôle                                                                           |
| ------------ | ---------------------------------------------------------------------------------- |
| `pre-commit` | `npm run check:pre-commit` (`lint-staged`) et Gitleaks sur les changements indexés |
| `commit-msg` | Commitlint sur le message                                                          |
| `pre-push`   | `CI=true npm run check:pre-push` : qualité complète puis E2E                       |

`lint-staged` applique :

- ESLint `--fix` puis Prettier sur TS, JS, MJS, CJS et HTML.
- Stylelint `--fix` puis Prettier sur SCSS, CSS et Sass.
- Prettier sur JSON, Markdown et YAML.

Les corrections automatiques peuvent modifier les fichiers : relire le diff. Le pré-commit reste limité aux fichiers indexés et à Gitleaks, lancé dans l'image Docker officielle `ghcr.io/gitleaks/gitleaks:latest` ; il nécessite Docker accessible et peut télécharger l'image au premier lancement. Le pré-push exécute les contrôles complets de `quality.yml` via `npm run check:ci`, puis les E2E. Il peut prendre plusieurs minutes et nécessite Google Chrome localement ; la CI installe et teste séparément Chromium et Firefox.

## Vérifications avant l'intégration directe

```bash
CI=true npm run check:pre-push
```

En local, installer Google Chrome puis lancer `CI=true npm run check:pre-push` ; Playwright réutilise le navigateur système et ne télécharge pas Chromium ou Firefox. La CI télécharge ses propres navigateurs Playwright.

### Couverture Vitest

Vitest 5.1.2 et `@vitest/coverage-v8` 5.1.2 sont utilisés ensemble. `angular.json` impose les seuils globaux suivants : **80 %** pour statements, branches, functions et lines. Les rapports sont disponibles dans `coverage/angular-template-v22/` et publiés comme artefacts CI. Une couverture insuffisante fait échouer la CI.

Les tests métier (services, Guards, Interceptors, Signals, composants et parcours critiques) doivent être ajoutés au fur et à mesure des fonctionnalités.

## Contrôles CI et contributions

Les workflows qualité, Playwright et Gitleaks s'exécutent sur les pushes vers `develop` et `main`. Le pré-push lance localement les contrôles qualité et E2E avant l'envoi ; Gitleaks est vérifié au pré-commit et à nouveau par la CI après le push. Vérifier les résultats GitHub Actions après chaque push. Aucun contrôle ne s'exécute sur une Pull Request.

Les audits complets hebdomadaires/manuels sont informatifs et la publication est manuelle ; ils ne sont pas lancés par les hooks.

Garder chaque branche de travail ciblée sur un changement cohérent et documenter les vérifications dans le commit ou le suivi associé. Le workflow de release est manuel et réservé à `main`.

## Mise à jour des dépendances

Le fichier de configuration Dependabot a été retiré : les mises à jour planifiées npm et GitHub Actions ne sont plus proposées automatiquement. Les mises à jour de sécurité Dependabot peuvent toutefois dépendre d'un réglage distinct dans GitHub ; les désactiver dans les paramètres du dépôt si aucune PR automatique n'est souhaitée. Mettre à jour les dépendances manuellement, sur une branche de travail, puis suivre le workflow de rebase et d'intégration directe décrit plus haut.

- Vérifier les contraintes de compatibilité avant une mise à jour majeure.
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
- Gitleaks analyse les pushes vers `develop` et `main` dans GitHub Actions.
- `npm run audit` vérifie les dépendances de production et bloque sur les vulnérabilités élevées ou critiques.
- `npm run audit:full` vérifie aussi les dépendances de développement ; un audit hebdomadaire produit un rapport JSON.
- Les vulnérabilités transitives connues de la chaîne Semantic Release → npm restent sous surveillance. Elles ne sont pas corrigées par le simple fait que l'audit de production soit vert.

En cas de fuite d'un vrai secret : le révoquer ou le renouveler immédiatement, puis corriger le dépôt et évaluer l'exposition dans l'historique Git.

## Publication des versions

Les développements sont intégrés directement dans `develop` et les releases officielles partent de `main`. Promouvoir `develop` vers `main` par fast-forward uniquement :

```bash
git fetch origin
git switch develop
git pull --ff-only origin develop
git switch main
git pull --ff-only origin main
git merge --ff-only origin/develop
git push origin main
```

1. Vérifier que les workflows qualité, Playwright et Gitleaks ont réussi sur le dernier commit de `develop`, puis ceux lancés sur le push vers `main`.
2. Dans **GitHub Actions → Semantic Release**, lancer `workflow_dispatch` sur `main` avec `dry_run = true`.
3. Examiner la version calculée et les release notes.
4. Relancer manuellement avec `dry_run = false` pour publier.
5. Vérifier le tag `vX.Y.Z` et la GitHub Release.

Conventional Commits pilote SemVer : `fix` → PATCH, `feat` → MINOR, changement incompatible → MAJOR. Aucune publication npm ni aucun déploiement automatique ne sont configurés.

**Première release publiée : `v1.0.0`.**

## Documentation

Mettre à jour [README.md](README.md) pour tout changement d'installation, d'architecture ou de commande, et ce guide pour toute évolution des conventions d'équipe.
