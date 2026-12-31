# Angular Template v22

Template de démarrage pour applications **Angular 22**, avec une architecture par fonctionnalités et une chaîne de qualité automatisée.

> Ce dépôt est un socle de développement. Les dossiers réservés à de futures fonctionnalités ne sont pas des implémentations prêtes à l'emploi.

## Prérequis

- **Node.js 24** (version utilisée en CI)
- **npm 11** (`packageManager: npm@11.13.0` dans `package.json`)
- Git
- **Docker**, accessible à l'utilisateur, pour lancer Gitleaks au pré-commit (l'image est téléchargée au premier lancement)

## Installation et démarrage

```bash
npm ci
npm start
```

Ouvrir <http://localhost:4200/>. `npm ci` utilise les versions verrouillées dans `package-lock.json`.

Pour activer la licence PrimeUI de développement sans l’ajouter aux fichiers suivis par Git, définir `PRIMEUI_LICENSE` avant `npm start` ou `npm run start:mocks`. Le script de démarrage crée une surcharge locale ignorée par Git et la retire à l’arrêt du serveur. La clé est transmise au navigateur, conformément au fonctionnement de PrimeNG.

Pour démarrer avec les API de démonstration simulées : `npm run start:mocks`. Voir les [scénarios MSW](docs/architecture/mocks.md).

Pour générer un composant :

```bash
npx ng generate component features/example/pages/example
```

Pour consulter les générateurs : `npx ng generate --help`.

## Architecture

```text
src/
├── app/
│   ├── app.ts / app.html / app.sass
│   ├── app.config.ts
│   ├── app.routes.ts
│   ├── core/
│   │   ├── auth/                  # Prévu pour l'authentification
│   │   ├── layout/main-layout/    # Layout principal
│   │   └── utils/                 # Utilitaires transverses
│   ├── features/
│   │   └── home/pages/home/       # Fonctionnalité d'accueil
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

- **`core/`** : infrastructure et éléments globaux.
- **`features/`** : fonctionnalités regroupées par domaine.
- **`shared/`** : éléments réutilisables.
- Certains dossiers sont encore vides et prévus pour les développements futurs.
- Tests unitaires colocalisés (`*.spec.ts`) ; tests E2E dans `tests/`.

## Commandes npm

| Commande                  | Fonction                                                                              |
| ------------------------- | ------------------------------------------------------------------------------------- |
| `npm start`               | Serveur Angular local                                                                 |
| `npm run start:mocks`     | Serveur de développement avec les mocks MSW                                           |
| `npm run build`           | Build Angular standard                                                                |
| `npm run build:prod`      | Build de production                                                                   |
| `npm run watch`           | Build développement en surveillance                                                   |
| `npm run typecheck`       | Build Angular de développement, incluant la compilation et les vérifications de types |
| `npm test`                | Tests unitaires Angular/Vitest                                                        |
| `npm run test:ci`         | Tests unitaires sans surveillance                                                     |
| `npm run test:coverage`   | Tests unitaires avec couverture                                                       |
| `npm run test:e2e`        | Tests Playwright                                                                      |
| `npm run storybook`       | Lance l'atelier de documentation UI sur le port 6006                                  |
| `npm run build-storybook` | Génère le site Storybook statique dans `storybook-static/`                            |
| `npm run lint`            | ESLint via Angular CLI                                                                |
| `npm run lint:fix`        | Corrections ESLint automatiques                                                       |
| `npm run lint:styles`     | Stylelint CSS, SCSS et Sass                                                           |
| `npm run check:ci`        | Vérifications qualité exécutées par la CI                                             |
| `npm run format`          | Formatage Prettier                                                                    |
| `npm run format:check`    | Vérification Prettier                                                                 |
| `npm run knip`            | Détection de fichiers, exports et dépendances inutilisés                              |
| `npm run audit`           | Audit des dépendances de production (high+)                                           |
| `npm run audit:full`      | Audit de toutes les dépendances (high+)                                               |
| `npm run commit`          | Assistant Conventional Commits (`czg`)                                                |
| `npm run commitlint`      | Lance Commitlint (message à fournir)                                                  |

## Tests

### Unitaires : Vitest 5

Le projet utilise **Vitest 5.1.2** et `@vitest/coverage-v8` 5.1.2.

```bash
npm run test:ci
npm run test:coverage
```

Rapports de couverture : `coverage/angular-template-v22/` (HTML et LCOV). Le workflow qualité les conserve comme artefacts GitHub Actions.

Les seuils globaux définis dans `angular.json` sont :

| Indicateur | Minimum |
| ---------- | ------: |
| Statements |    80 % |
| Branches   |    80 % |
| Functions  |    80 % |
| Lines      |    80 % |

Un seuil non atteint fait échouer la commande de couverture et donc la CI. Ces seuils concernent les fichiers inclus dans le rapport ; les objectifs par catégorie métier restent à définir.

### End-to-end : Playwright

```bash
npm run test:e2e
```

En local, Playwright utilise Google Chrome installé sur le système (`channel: chrome`) ; aucune installation de navigateur Playwright n'est nécessaire. La CI installe et teste Chromium et Firefox séparément. La configuration du serveur de test, des traces et des captures est dans `playwright.config.ts`.

Les tests démarrent leur propre serveur sur le port `4300` : le serveur de développement peut rester ouvert sur `4200`.

## Routing et navigation

Les pages sont chargées à la demande, les titres sont centralisés et les adresses inconnues affichent une page 404. Voir les [conventions de routing](docs/architecture/routing.md), dont la configuration serveur nécessaire au rechargement d'une route.

## Accessibilité et responsive

L'audit des écrans et de la navigation existants, les dimensions vérifiées et les limites des contrôles sont décrits dans [l'architecture accessibilité et responsive](docs/architecture/accessibility-responsive.md).

## Formulaires

Les conventions Angular Signal Forms et les contrôles partagés `rm-` sont décrits dans [l'architecture des formulaires](docs/architecture/forms.md).

## Gestion d’état

Les conventions d’utilisation des Signals Angular et de NgRx Signal Store, avec un exemple feature-local testable, sont décrites dans [l’architecture de gestion d’état](docs/architecture/state-management.md).

## Internationalisation

L’application propose le français et l’anglais, avec changement de langue persistant et traductions PrimeNG synchronisées. Voir les [conventions d’internationalisation](docs/architecture/internationalization.md).

## Déploiement Docker

L’image multi-stage sert le build Angular avec Nginx non-root sur le port `8080`. La configuration runtime est validée et générée au démarrage, ce qui permet d’utiliser la même image en préproduction et en production. Voir [Docker et configuration runtime](docs/architecture/runtime-configuration.md#9-docker-nginx-et-déploiement).

```bash
cp .env.docker.example .env
# Remplacer les URL d’exemple dans .env avant un déploiement réel.
docker compose up --build -d
docker compose ps
```

Le conteneur n’embarque pas l’API ; les URL doivent pointer vers des API accessibles par le navigateur. Les valeurs de `app-config.json`, dont `PRIMEUI_LICENSE`, sont publiques côté client.

## Erreurs et notifications

Les couleurs, polices et thèmes PrimeNG et Tailwind proviennent des mêmes tokens. Voir le [design system `rm-`](docs/architecture/design-system.md).

La gestion centralisée présente des messages génériques pour les erreurs HTTP et inattendues, et utilise PrimeNG Toast pour les notifications. Aucune télémétrie distante (GlitchTip/Sentry) n'est intégrée ; les erreurs ne sont pas envoyées à un service externe. PrimeNG 22 requiert une clé PrimeUI valide dans `primeUiLicense` ; cette clé est envoyée au navigateur, mais ne doit pas être committée dans les fichiers de configuration. Consulte [l'architecture](docs/architecture/error-handling.md).

## Qualité du code

- **ESLint + SonarJS** : analyse TypeScript et règles de maintenabilité.
- **Prettier + EditorConfig** : formatage cohérent.
- **Stylelint** : vérification CSS/SCSS/Sass et convention BEM pour les classes personnalisées.
- **Knip** : détection des dépendances, exports et fichiers inutilisés.
- **SonarQube for IDE** : analyse locale dans WebStorm, sans Quality Gate serveur.
- **Qodana** : `qodana.yaml` est présent ; aucune exécution CI n'est présumée.

Avant l'intégration directe dans `develop` ou la promotion vers `main` :

```bash
CI=true npm run check:pre-push
```

## Hooks Git et contributions

Husky est installé via le script npm `prepare`. Les hooks ont des rôles distincts : `pre-commit` valide uniquement les fichiers indexés et recherche les secrets ; `pre-push` exécute une fois les contrôles qualité complets et les E2E, comme la CI. Google Chrome et Docker accessible doivent être installés ; Gitleaks s'exécute dans son image Docker officielle :

- **pre-commit** : `npm run check:pre-commit` (`lint-staged`) et Gitleaks sur les changements indexés.
- **commit-msg** : Commitlint vérifie Conventional Commits.
- **pre-push** : `CI=true npm run check:pre-push` (qualité complète via `check:ci`, puis E2E).

Le pré-commit applique les corrections automatiques de `lint-staged` avant de scanner le diff indexé avec `docker run`. Docker doit pouvoir joindre son daemon et télécharger `ghcr.io/gitleaks/gitleaks:latest` au premier lancement. Le pré-push peut prendre plusieurs minutes ; localement, les E2E utilisent Google Chrome système, tandis que la CI teste Chromium et Firefox. Les audits complets hebdomadaires/manuels et la publication manuelle ne sont pas lancés par ces hooks.

Voir [CONTRIBUTING.md](CONTRIBUTING.md) pour le workflow Git et les conventions d'équipe.

## GitHub Actions et sécurité

| Workflow                               | Rôle                                                                                      |
| -------------------------------------- | ----------------------------------------------------------------------------------------- |
| `.github/workflows/quality.yml`        | Formatage, ESLint, Stylelint, Knip, compilation, couverture, build et audit de production |
| `.github/workflows/playwright.yml`     | Tests E2E Chromium et Firefox                                                             |
| `.github/workflows/security-audit.yml` | Audit npm complet hebdomadaire et manuel, rapport JSON et avertissements                  |
| `.github/workflows/gitleaks.yml`       | Détection de secrets dans le dépôt                                                        |
| `.github/workflows/release.yml`        | Publication manuelle des versions                                                         |

Les conditions et permissions exactes sont définies dans les fichiers YAML.

Les workflows qualité, Playwright et Gitleaks se déclenchent sur les pushes vers `develop` et `main`, pas sur les Pull Requests. La CI valide donc les changements après leur push direct.

### Audit des dépendances

- `npm run audit` : dépendances de production, contrôle bloquant pour les vulnérabilités **high** et **critical**.
- `npm run audit:full` : dépendances de production et de développement, suivi hebdomadaire sans blocage automatique des changements.

Des vulnérabilités transitives de développement, principalement dans la chaîne Semantic Release → npm (`tar`, `glob`, `minimatch`), restent surveillées. Elles ne sont pas considérées comme corrigées et aucun `npm audit fix --force` n'est appliqué automatiquement.

### Dependabot

Le fichier de configuration Dependabot a été retiré : les mises à jour planifiées npm et GitHub Actions ne sont plus proposées automatiquement. Les mises à jour de sécurité Dependabot peuvent toutefois dépendre d'un réglage distinct dans GitHub ; les désactiver dans les paramètres du dépôt si aucune PR automatique n'est souhaitée. Mettre à jour les dépendances manuellement en suivant le workflow de rebase décrit dans [CONTRIBUTING.md](CONTRIBUTING.md).

Les mises à jour majeures de **TypeScript** (Angular 22 requiert `>=6.0 <6.1`) et de **Semantic Release** (la version 26.0.2 requiert Node.js `>=26.13`) sont actuellement exclues.

Les rulesets GitHub doivent autoriser les pushes directs des mainteneurs sur `develop` et `main`, sans exiger de Pull Request. La CI s'exécute après chaque push et ne bloque donc pas un changement avant son intégration.

## Gestion des versions

Le projet utilise **Semantic Release 25**, les Conventional Commits et le versionnement **SemVer**.

| Type de changement       | Version |
| ------------------------ | ------- |
| `fix:`                   | PATCH   |
| `feat:`                  | MINOR   |
| `BREAKING CHANGE` ou `!` | MAJOR   |

### Publication manuelle

1. Promouvoir `develop` vers `main` avec `git merge --ff-only origin/develop`, puis pousser `main` (`git push origin main`). La procédure complète est dans [CONTRIBUTING.md](CONTRIBUTING.md).
2. Vérifier les workflows qualité et Playwright sur le dernier commit de `main`.
3. Dans GitHub : **Actions → Semantic Release → Run workflow**.
4. Sélectionner `main` et `dry_run = true` pour simuler.
5. Vérifier le calcul de version et les notes générées.
6. Relancer manuellement avec `dry_run = false` pour publier.

Le workflow vérifie la branche, le SHA et les contrôles CI avant publication. La publication crée un tag `vX.Y.Z` et une GitHub Release, sans publication npm ni déploiement automatique.

**Première version publiée : `v1.0.0`.**

## Évolutions prévues

La dockerisation (Dockerfile multi-stage, Nginx, configuration runtime, Docker Compose) et le scan Trivy sont traités dans une issue distincte. Aucun Dockerfile n'est actuellement inclus.

## Contribution

Voir [CONTRIBUTING.md](CONTRIBUTING.md).
