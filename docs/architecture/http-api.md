# Couche HTTP et conventions API

Les services métier utilisent `Api` et exposent leurs propres méthodes aux composants ; les composants n'assemblent pas d'URL et n'appellent pas directement `HttpClient`. Les endpoints sont des chemins relatifs, sans origine. Par défaut, `apiBaseUrl` désigne le backend PHP ; `{ backend: 'nest' }` sélectionne `nestApiBaseUrl`. Ces URLs publiques sont chargées depuis la configuration runtime ; l'absence de l'URL NestJS provoque une erreur explicite lors de sa sélection. Voir [configuration runtime](runtime-configuration.md).

```ts
interface User {
  id: number;
  name: string;
}
const isUser = (value: unknown): value is User =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as User).id === 'number' &&
  typeof (value as User).name === 'string';

api.get<User>('users/1', { backend: 'nest', validate: isUser });
```

Les méthodes `get`, `post`, `put`, `patch` et `delete` retournent des observables froids : chaque abonnement déclenche une requête. Le type générique seul ne valide pas les données JSON ; fournir `validate` pour les contrats nécessitant une validation à l'exécution. Une réponse invalide produit une `ApiError` de type `invalid-response`. Les services métier définissent les interfaces et validateurs propres à chaque endpoint et adaptent les formats réels des deux backends ; aucune enveloppe serveur n'est supposée.

## Listes et nommage

Pour les nouveaux endpoints convenus avec les backends, utiliser des ressources au pluriel en `kebab-case`, `page` (base 1), `pageSize`, `sort` (nom du champ), `order` (`asc` ou `desc`) et des paramètres de filtre nommés d'après les champs. Le modèle `ApiPage<T>` définit `{ items, page, pageSize, total }`, avec `total` avant pagination. Ces conventions ne transforment pas automatiquement les API existantes : adapter explicitement chaque contrat backend dans son service métier. `ApiListParams` décrit les paramètres scalaires usuels.

## Erreurs, délai et reprise

L'interceptor global convertit les erreurs HTTP en `ApiError` : `kind`, `status`, `message` utilisateur et `correlationId`. Les statuts 400, 401, 403, 404 et 5xx, erreurs réseau, délais et erreurs de décodage sont distingués ; les corps et messages techniques serveur ne sont pas exposés. Une 401 ne déclenche pas automatiquement de redirection ni de renouvellement de session. Aucun interceptor d'authentification n'est ajouté avant définition du mécanisme d'identité ; ne jamais placer de secret dans la configuration publique.

Le délai par défaut est de 30 secondes par tentative, modifiable via `timeout` en millisecondes. Le retry est désactivé par défaut ; `retry: true` sur un GET autorise deux nouvelles tentatives après 500 ms puis 1 000 ms, uniquement pour une erreur réseau/délai (statut 0) ou 503. Les mutations ne sont jamais reprises automatiquement. Le délai et l'attente de retry s'ajoutent à la durée totale.

Un `X-Correlation-ID` existant est conservé ; sinon un UUID est généré si `crypto.randomUUID` est disponible. L'interceptor s'applique à toutes les requêtes `HttpClient` : les serveurs et leur configuration CORS doivent autoriser cet en-tête. Les IDs de réponse ne remplacent pas celui envoyé. Ne pas y inclure de données personnelles ; la génération n'est pas garantie hors contexte sécurisé.

## Annulation et rafraîchissement

Se désabonner annule la requête en cours et les reprises en attente. Dans les composants, utiliser `AsyncPipe` ou `takeUntilDestroyed` ; utiliser `switchMap` pour remplacer une recherche obsolète. Les mutations ne sont pas annulées comme garantie d'annulation côté serveur. Il n'y a pas de cache ni de rafraîchissement automatique : le service métier relance explicitement la lecture après une mutation réussie ou sur action utilisateur, et gère les conflits de concurrence selon le contrat backend.

# Couche HTTP et mocks API

- Mise en place d’une couche HTTP commune aux backends PHP et NestJS : configuration des URLs, gestion des erreurs, délais et reprises.
- Intégration de Mock Service Worker pour simuler des réponses API en développement et en test, sans backend pour les routes de démonstration couvertes.
- Ajout de tests et documentation des conventions et scénarios.
