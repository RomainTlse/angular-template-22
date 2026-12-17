# Angular Template v22

Template de démarrage pour applications **Angular 22**, avec une architecture organisée par fonctionnalités et une chaîne de qualité automatisée.

> Ce dépôt est un socle de développement. Les dossiers réservés à de futures fonctionnalités ne constituent pas des implémentations prêtes à l'emploi.

## Prérequis

- **Node.js 24** (version utilisée dans la CI)
- **npm 11.13.0** (version déclarée dans `package.json`)
- Git

## Installation et démarrage

```bash
npm ci
npm start
```

Ouvrir <http://localhost:4200/>. `npm ci` installe les dépendances selon `package-lock.json`.

Pour générer un composant :

```bash
npx ng generate component features/example/pages/example
```

Pour consulter les générateurs disponibles : `npx ng generate --help`.

## Architecture

```text
src/
├── app/
│   ├── app.ts / app.html / app.sass
│   ├── app.config.ts
│   ├── app.routes.ts
│   ├── core/
│   │   ├── auth/                 # Réservé à l'authentification
│   │   ├── layout/main-layout/   # Layout principal
│   │   └── utils/                # Utilitaires transverses
│   ├── features/
│   │   └── home/pages/home/      # Fonctionnalité d'accueil
│   └── shared/
│       ├── components/
│       ├── directives/
│       ├── models/
│       ├── pipes/
│       └── services/
├── index.html
├── main.ts
└── styles.sass
```

- **`core/`** : infrastructure et éléments globaux de l'application.
- **`features/`** : fonctionnalités regroupées par domaine.
- **`shared/`** : éléments réutilisables entre fonctionnalités.
- Les dossiers vides constituent des emplacements prévus pour les développements futurs.
- Les tests unitaires sont colocalisés avec les composants (`*.spec.ts`). Les tests E2E sont dans `tests/`.

## Commandes npm

| Commande                | Fonction                                                                        |
| ----------------------- | ------------------------------------------------------------------------------- |
| `npm start`             | Serveur Angular local                                                           |
| `npm run build`         | Build Angular standard                                                          |
| `npm run build:prod`    | Build de production                                                             |
| `npm run watch`         | Build développement en mode surveillance                                        |
| `npm run typecheck`     | Build Angular de développement (inclut la compilation, pas seulement le typage) |
| `npm test`              | Tests unitaires Angular/Vitest                                                  |
| `npm run test:ci`       | Tests unitaires sans surveillance                                               |
| `npm run test:coverage` | Tests unitaires avec couverture                                                 |
| `npm run test:e2e`      | Tests Playwright                                                                |
| `npm run lint`          | ESLint via Angular CLI                                                          |
| `npm run lint:fix`      | Correction ESLint lorsque possible                                              |
| `npm run lint:styles`   | Stylelint sur CSS, SCSS et Sass                                                 |
| `npm run format`        | Formatage Prettier                                                              |
| `npm run format:check`  | Vérification Prettier                                                           |
| `npm run knip`          | Recherche de code et dépendances inutilisés                                     |
| `npm run audit`         | Audit npm des dépendances de production (niveau high+)                          |
| `npm run audit:full`    | Audit npm complet (niveau high+)                                                |
| `npm run commit`        | Assistant interactif de commit (`czg`)                                          |
| `npm run commitlint`    | Lance Commitlint (nécessite un message en entrée)                               |

## Tests

### Unitaires : Vitest

```bash
npm run test:ci
npm run test:coverage
```

La couverture est générée sous `coverage/` ; le workflow qualité publie l'artefact de couverture. Les seuils éventuels sont définis dans la configuration de tests, et non dans ce document.

### End-to-end : Playwright

```bash
npx playwright install
npm run test:e2e
```

Le comportement du serveur de test et les navigateurs ciblés sont définis dans `playwright.config.ts`. Un workflow dédié existe dans `.github/workflows/playwright.yml`.

## Qualité du code

- **ESLint + SonarJS** : analyse du code TypeScript et des fichiers pris en charge.
- **Prettier + EditorConfig** : formatage cohérent.
- **Stylelint** : vérification des styles CSS/SCSS/Sass ; convention BEM pour les classes personnalisées.
- **Knip** : détection de fichiers, exports et dépendances inutilisés.
- **SonarQube for IDE** : analyse locale facultative dans WebStorm ; ce n'est pas un Quality Gate serveur.
- **Qodana** : un fichier `qodana.yaml` est présent ; son exécution n'est pas présumée dans la CI.

Avant une Pull Request :

```bash
npm run format:check
npm run lint
npm run lint:styles
npm run knip
npm run typecheck
npm run test:coverage
npm run build:prod
```

## Hooks Git et contributions

Husky est installé via le script npm `prepare` :

- **pre-commit** : `lint-staged` applique ESLint/Prettier ou Stylelint/Prettier selon les fichiers indexés.
- **commit-msg** : Commitlint valide le format Conventional Commits.
- **pre-push** : build Angular de développement (`typecheck`) et tests unitaires (`test:ci`).

Consulter [CONTRIBUTING.md](CONTRIBUTING.md) pour les conventions, la procédure de contribution et les exemples de commits.

## GitHub Actions et sécurité

| Workflow                               | Rôle                                                                          |
| -------------------------------------- | ----------------------------------------------------------------------------- |
| `.github/workflows/quality.yml`        | Formatage, lint, Knip, compilation, tests avec couverture, build et audit npm |
| `.github/workflows/playwright.yml`     | Tests end-to-end Playwright                                                   |
| `.github/workflows/security-audit.yml` | Contrôles de sécurité                                                         |
| `.github/workflows/gitleaks.yml`       | Recherche de secrets exposés                                                  |
| `.github/workflows/release.yml`        | Automatisation des releases                                                   |

Les déclencheurs, permissions et conditions exacts sont définis dans les fichiers YAML correspondants.

**Dependabot** (`.github/dependabot.yml`) vérifie les dépendances npm et GitHub Actions chaque lundi à 08:00 (Europe/Paris), avec des PR vers `develop`. Les mises à jour mineures/correctives npm sont regroupées ; les mises à jour majeures nécessitent une revue attentive.

Les branches `main` et `develop` disposent de rulesets GitHub. Le passage vers `main` suit le processus de revue et de release du dépôt.

## Gestion des versions

Le dépôt contient `release.config.mjs` et les dépendances **semantic-release**. Se reporter au workflow `release.yml` et à cette configuration pour les conditions réelles de publication ; la présence de ces outils ne signifie pas qu'une publication a lieu à chaque merge.

## Évolutions prévues

La **dockerisation** (Dockerfile multi-stage, Nginx, configuration runtime, Docker Compose) et l'analyse d'images avec **Trivy** font l'objet d'un chantier ultérieur. Aucun Dockerfile n'est actuellement inclus dans ce socle.

## Contribution

Voir [CONTRIBUTING.md](CONTRIBUTING.md).
