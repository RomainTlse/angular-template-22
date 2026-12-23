# Simulations API avec MSW

`npm run start:mocks` active MSW avant le démarrage Angular. `npm start` et le build de production ne l'activent pas ; le worker est copié uniquement dans le build `mocks`. Le worker nécessite localhost ou un contexte HTTPS sécurisé. Ne déployez pas la configuration `mocks`.

Les URL utilisées sont `apiBaseUrl` et, si définie, `nestApiBaseUrl` dans `public/config/app-config.json`. Elles doivent être des URL HTTP(S) absolues sans identifiants, paramètres ni fragment. Seul le chemin exact `<url>/mock-demo/items` est simulé : les autres requêtes continuent vers le réseau. Ces exemples ne représentent pas les contrats métier réels.

## Scénarios

Pour chaque backend, appeler `GET /mock-demo/items` via `Api` :

- `page=2&pageSize=1` : réponse paginée `ApiPage`, pages à partir de 1 ; valeurs par défaut 1 et 10.
- `empty=true` : liste vide.
- `status=400`, `401`, `403`, `404` ou `500` : erreur HTTP correspondante.
- `network=error` : erreur réseau.
- `delayMs=1000` : attente en millisecondes, limitée à 5 secondes ; compatible avec les tests de timeout.

`POST /mock-demo/items` accepte `{ "name": "Exemple" }` et renvoie `201` ; un nom absent ou vide renvoie `400`. Les paramètres d'erreur et de délai fonctionnent aussi en POST. L'erreur réseau prend priorité sur `status` et le délai précède la réponse. Les créations ne sont pas persistées.

Les paramètres se combinent avec `ApiRequestOptions.params`, par exemple :

```ts
api.get('mock-demo/items', { backend: 'nest', params: { status: 500 } });
```

## Étendre et tester

Regrouper les handlers par fonctionnalité dans `src/mocks/handlers/`, nommer les fichiers d'après la ressource et centraliser les données de démonstration dans `src/mocks/data/`. Réutiliser les interfaces API de l'application plutôt que recopier leurs contrats. Ajouter les nouveaux handlers au démarrage et aux tests ; MSW ne les découvre pas automatiquement.

Les tests utilisent `setupServer` de `msw/node`, fermé après la suite et réinitialisé après chaque test. `npm run test:ci` vérifie les handlers et leur compatibilité avec `Api`. Après une mise à jour de MSW, régénérer le fichier fourni par la bibliothèque avec `npx msw init src/mocks --no-save` et inclure le changement dans le commit.
