# Configuration runtime des environnements Angular

> Projet : `angular-template-v22`  
> Issue : **#10**  
> État : configuration Angular, script de préparation du build et déploiement Docker/Nginx opérationnels.

## 1. Objectif

Le template Angular charge sa configuration applicative depuis un fichier JSON **au démarrage**, plutôt que d'intégrer les valeurs propres à chaque environnement dans le bundle JavaScript. Cela permet de conserver un build Angular commun et de sélectionner les paramètres publics au moment du déploiement.

Le déploiement Docker conserve un build Angular unique et génère le JSON propre à l’environnement au démarrage du conteneur. Le même identifiant d’image peut donc être utilisé en préproduction et en production avec des variables publiques différentes.

## 2. Environnements

| Environnement | Identifiant | Source de configuration            | Usage                       |
| ------------- | ----------- | ---------------------------------- | --------------------------- |
| Développement | `dev`       | `public/config/app-config.json`    | Exécution locale            |
| Préproduction | `preprod`   | `config/environments/preprod.json` | Validation avant production |
| Production    | `prod`      | `config/environments/prod.json`    | Déploiement de production   |

Les environnements de démonstration temporaires ne sont **pas pris en charge** par le script actuel. Ils seront étudiés lorsqu'un besoin concret sera défini.

## 3. Structure et fichiers

```text
public/config/app-config.json
config/environments/preprod.json
config/environments/prod.json
src/app/core/config/app-config.ts
src/app/core/config/app-config.ts
src/app/app.config.ts
scripts/apply-runtime-config.mjs
knip.jsonc
```

- `app-config.ts` : contrat TypeScript de la configuration.
- `app-config.ts` : chargement et validation au démarrage de l'application.
- `app.config.ts` : intégration du chargement dans l'initialisation Angular.
- `public/config/app-config.json` : configuration distribuée pour le développement.
- `config/environments/*.json` : sources utilisées pour préparer les builds de préproduction et de production.
- `apply-runtime-config.mjs` : vérifie et copie la configuration choisie dans le build.
- `knip.jsonc` : déclare le script de déploiement comme point d'entrée pour Knip.

## 4. Format de configuration

Exemple de configuration de développement :

```json
{
  "environment": "dev",
  "apiBaseUrl": "http://localhost:3000/api"
}
```

Exemple de préproduction :

```json
{
  "environment": "preprod",
  "apiBaseUrl": "https://api-preprod.example.com/api"
}
```

Exemple de production :

```json
{
  "environment": "prod",
  "apiBaseUrl": "https://api.example.com/api"
}
```

Les domaines `example.com` sont **des valeurs d'exemple**, à remplacer avant tout déploiement réel.

Le champ public facultatif `nestApiBaseUrl` configure le backend NestJS distinct. Il doit être une URL HTTP(S) valide et respecte les mêmes restrictions de déploiement que `apiBaseUrl`. S'il est absent, les appels vers NestJS échouent explicitement ; `apiBaseUrl` reste l'URL par défaut du backend PHP. Voir [les conventions HTTP](http-api.md).

| Clé              | Type   | Rôle                                   | Sensibilité |
| ---------------- | ------ | -------------------------------------- | ----------- |
| `environment`    | chaîne | Identifie `dev`, `preprod` ou `prod`   | Publique    |
| `apiBaseUrl`     | chaîne | URL de base de l'API HTTP(S)           | Publique    |
| `primeUiLicense` | chaîne | Clé de licence PrimeUI pour PrimeNG 22 | Publique    |

PrimeNG 22 requiert une clé valide de Community License (si le projet respecte tous les critères) ou de licence commerciale. `primeUiLicense` est lu avant le démarrage Angular puis transmis à `providePrimeNG`. En local, `npm start` et `npm run start:mocks` acceptent `PRIMEUI_LICENSE` : le script crée `public/config/app-config.local.json`, ignoré par Git, puis le retire à l'arrêt du serveur. Pour un build de déploiement, le script de préparation accepte aussi `PRIMEUI_LICENSE` dans l'environnement pour surcharger le champ correspondant sans commiter la clé : `PRIMEUI_LICENSE="$PRIMEUI_LICENSE" node scripts/apply-runtime-config.mjs prod`. La valeur est livrée au navigateur et ne doit pas être traitée comme un secret. Sans clé valide, PrimeNG affiche un avertissement de licence.

## 5. Chargement au démarrage

Le service `AppConfigService` charge le JSON avant que les fonctionnalités qui en dépendent ne s'exécutent. La configuration doit être disponible dès l'initialisation de l'application. Une configuration absente ou invalide doit provoquer une erreur explicite, et non un fonctionnement silencieux avec des valeurs de secours non maîtrisées.

Le fichier attendu dans le build est :

```text
dist/angular-template-v22/browser/config/app-config.json
```

Ne pas coder les URLs d'API directement dans les composants et services métier : lire la configuration centralisée.

## 6. Préparer un build pour un environnement

Depuis la racine du dépôt, construire l'application :

```bash
npm run build:prod
```

Puis appliquer **un seul** environnement :

```bash
node scripts/apply-runtime-config.mjs preprod
```

ou :

```bash
node scripts/apply-runtime-config.mjs prod
```

Le script :

1. Accepte uniquement `preprod` ou `prod`.
2. Lit et analyse `config/environments/<environnement>.json`.
3. Exige un objet JSON, un champ `environment` cohérent et un `apiBaseUrl` non vide.
4. Exige une URL avec protocole `http:` ou `https:`.
5. Rejette les hôtes locaux `localhost`, `127.0.0.1` et `::1` pour ces deux environnements.
6. Vérifie l'existence de `dist/angular-template-v22/browser/index.html`.
7. Copie le JSON validé vers `dist/angular-template-v22/browser/config/app-config.json`.
8. Retourne un code de sortie non nul en cas d'échec.

Vérifier le résultat :

```bash
cat dist/angular-template-v22/browser/config/app-config.json
```

**Important :** appliquer `prod` après `preprod` remplace le JSON précédemment copié. Le script prépare un répertoire `dist` pour un environnement à la fois ; il ne déploie pas l'application et ne modifie pas une image Docker existante.

## 7. Contrôles qualité

```bash
npx prettier --check config/environments/*.json scripts/apply-runtime-config.mjs knip.jsonc
npm run knip
```

Le script est déclaré dans `knip.jsonc` via :

```jsonc
"entry": ["scripts/apply-runtime-config.mjs"]
```

Les commandes de build, tests et lint du projet doivent également réussir avant intégration. Des contrôles CI réussis ne remplacent pas une vérification du déploiement réel.

## 8. Sécurité

- **Tout ce qui est dans `app-config.json` est public** : le navigateur peut le télécharger. Ne jamais y placer mot de passe, clé privée, secret OAuth/OIDC ou token d'accès durable. Aucune télémétrie d'erreurs n'est configurée ; l'application n'envoie pas les erreurs vers un service externe. La clé PrimeUI est transmise au client, comme requis par PrimeNG, et doit être fournie hors des fichiers suivis par Git.
- Une URL d'API et un identifiant client OAuth public peuvent être exposés si leur usage est prévu ainsi ; les autorisations restent contrôlées côté serveur.
- Le script accepte actuellement HTTP **et** HTTPS en préproduction et production. Une politique HTTPS obligatoire en production reste à décider et à implémenter.
- La validation côté frontend améliore la robustesse mais ne remplace pas la validation des requêtes et des permissions côté backend.
- Vérifier les fichiers JSON et l'historique Git avant publication pour éviter d'exposer des secrets accidentellement.

## 9. Docker, Nginx et déploiement

Le `Dockerfile` construit les assets Angular en multi-stage avec Node 26, puis les sert avec Nginx sur le port `8080`. L’image finale ne contient ni Node.js, ni les dépendances npm, ni les sources de l’application. Nginx s’exécute avec l’UID/GID `101`, sans capacités Linux ajoutées.

`docker/entrypoint.sh` valide et écrit `config/app-config.json` avant de lancer Nginx. Variables acceptées :

- `APP_ENVIRONMENT` : `preprod` ou `prod`.
- `API_BASE_URL` : URL HTTP(S) non vide, obligatoire.
- `NEST_API_BASE_URL` : URL HTTP(S) facultative.
- `PRIMEUI_LICENSE` : chaîne facultative correspondant au format de la licence PrimeUI.

Les URL locales (`localhost`, `127.0.0.1`, `::1`) sont rejetées hors développement. Les valeurs sont contrôlées avant insertion dans le JSON ; les guillemets, antislashs, espaces et caractères non encodés sont refusés. Une configuration invalide fait échouer le démarrage avant Nginx.

Nginx sert le fallback Angular pour les routes directes et actualisées, renvoie `/healthz` pour le health check, désactive le cache de `index.html` et du JSON runtime, et réserve le cache immutable d’un an aux fichiers JavaScript/CSS versionnés. Les fichiers d’assets non versionnés ont un cache de sept jours. La compression gzip et des en-têtes HTTP de sécurité sont activés ; aucune politique CSP n’est imposée afin de ne pas casser les composants dynamiques sans audit dédié.

`compose.yaml` utilise un système de fichiers racine en lecture seule, abandonne toutes les capacités et monte `/tmp` ainsi que le répertoire de configuration runtime en `tmpfs`. Le conteneur ne lance pas l’API : configurez ses URL avec des adresses accessibles depuis le navigateur.

Le stage Nginx applique `apk upgrade` pour intégrer les mises à jour de sécurité disponibles au moment du build. Si le build se fait derrière un proxy TLS d’entreprise, définir `CORPORATE_CA_CERT_FILE` dans `.env` avec le chemin du bundle CA PEM fourni par l’IT. Compose le passe comme secret BuildKit temporaire ; le certificat est retiré du bundle modifié avant la fin de la couche et n’est pas copié dans l’image finale. Ne désactivez pas la vérification TLS.

Préparer la configuration locale et démarrer le site :

```bash
cp .env.docker.example .env
# Éditer .env : remplacer les domaines example.com et définir PRIMEUI_LICENSE si nécessaire.
docker compose up --build -d
docker compose ps
docker compose logs web
```

L’image peut aussi être construite et démarrée sans Compose :

```bash
docker build -t angular-template-v22:local .
docker run --rm -p 8080:8080 \
  -e APP_ENVIRONMENT=prod \
  -e API_BASE_URL=https://api.example.com/api \
  angular-template-v22:local
```

Dans ce cas, ajouter des montages `tmpfs` sur `/tmp` et `/usr/share/nginx/html/config` si le système de fichiers du conteneur est en lecture seule.

Contrôles disponibles :

```bash
curl -i http://localhost:8080/healthz
curl -i http://localhost:8080/a-propos
curl -i http://localhost:8080/config/app-config.json
```

Le workflow `.github/workflows/docker-image.yml` construit l’image et lance Trivy sur les vulnérabilités `HIGH` et `CRITICAL` lors des pushes vers `main`/`develop` et sur déclenchement manuel. L’action Trivy est épinglée à un SHA complet. Localement, les tests du script runtime sont inclus dans `npm run test:scripts`.

## 10. Checklist de validation de la configuration runtime

- [x] Trois environnements principaux définis.
- [x] Configuration JSON chargée au démarrage Angular.
- [x] Modèle et service de configuration en place.
- [x] Script `preprod`/`prod` testé avec succès.
- [x] Knip configuré et vérifié localement.
- [x] Documentation du fonctionnement actuel rédigée.
- [ ] Vérifier formellement l'absence de secrets dans les configurations réelles.
- [x] Injecter le JSON au démarrage du conteneur Docker.
- [x] Configurer Nginx et vérifier les politiques de cache.
- [x] Tester plusieurs configurations avec le même script et sans rebuild des assets.
- [x] Ajouter les contrôles d’image Trivy à la CI.
- [ ] Vérifier formellement l'absence de secrets dans les configurations réelles de déploiement.

## 11. Dépannage rapide

| Symptôme                                                       | Cause probable                         | Action                                                 |
| -------------------------------------------------------------- | -------------------------------------- | ------------------------------------------------------ |
| `Usage: node scripts/apply-runtime-config.mjs <preprod\|prod>` | Environnement non pris en charge       | Utiliser `preprod` ou `prod`                           |
| `Expected environment ...`                                     | Valeur `environment` incohérente       | Corriger le JSON source                                |
| `apiBaseUrl must be a non-empty string`                        | URL absente ou vide                    | Renseigner une URL publique valide                     |
| Erreur `Invalid URL`                                           | URL mal formée                         | Vérifier le protocole et l'hôte                        |
| `Local API URLs are not allowed ...`                           | URL locale en préproduction/production | Utiliser l'URL d'API accessible dans cet environnement |
| Erreur sur `index.html`                                        | Build absent                           | Exécuter `npm run build:prod`                          |
| Knip signale le script inutilisé                               | Point d'entrée manquant                | Vérifier `entry` dans `knip.jsonc`                     |

---

_Documentation basée sur les fichiers, commandes et tests partagés pour l'issue #10. Les éléments Docker/Nginx sont explicitement non implémentés à ce stade._
