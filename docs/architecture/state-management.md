# Gestion d’état Angular

## Choix d’architecture

Les Signals natifs d’Angular restent le choix par défaut pour un état local simple, comme l’état d’un contrôle ou une préférence d’interface. NgRx Signal Store est réservé aux états partagés ou asynchrones qui bénéficient d’un contrat explicite, d’états de chargement et d’une logique réutilisable. Il n’y a pas de store global ni de dépendance à NgRx Store classique.

Les stores sont organisés par fonctionnalité sous `src/app/features/<feature>/data-access/<feature>.store.ts`. Ils sont ajoutés aux `providers` de leur composant ou route propriétaire, et non fournis globalement par défaut. La durée de vie du store suit ainsi celle de la fonctionnalité, et les ressources RxJS liées à son injection sont nettoyées avec son injecteur.

## Responsabilités

- Les composants affichent l’état et transmettent les intentions de l’utilisateur ; ils ne dupliquent pas les appels réseau.
- Les services `data-access` possèdent les appels HTTP et la validation du contrat de réponse.
- Le store coordonne les opérations de la fonctionnalité et expose un état immutable ainsi que des valeurs dérivées.
- Les `computed` restent synchrones et sans effet de bord.
- Les erreurs techniques brutes ne sont pas conservées dans l’état ; le traitement HTTP centralisé gère les notifications.
- Utiliser `rxMethod` quand une opération asynchrone ou une source réactive justifie les opérateurs RxJS. Choisir l’opérateur selon le comportement voulu (`switchMap` pour remplacer une requête précédente, par exemple).

## Exemple

`DemoItemsStore` est un exemple exécutable de store de fonctionnalité. Son service utilise le contrat `mock-demo/items`, fourni par MSW en mode `npm run start:mocks`. Il illustre `withState`, `withComputed`, `withMethods`, `patchState` et `rxMethod` avec les états `idle`, `loading`, `success` et `error`.

Un composant consommateur fournit le store à sa portée :

```typescript
@Component({
  providers: [DemoItemsStore],
})
export class DemoItemsPage {
  protected readonly store = inject(DemoItemsStore);

  constructor() {
    this.store.loadItems();
  }
}
```

L’exemple ne crée pas de route ni de fonctionnalité métier dans le template. Pour une vraie fonctionnalité, remplacer le modèle et le service de démonstration par le domaine et le contrat API correspondants. Ne pas adopter Signal Store seulement pour envelopper un état local trivial.

## Tests

`demo-items.store.spec.ts` teste les états initiaux, le chargement, le succès, les résultats vides, l’échec et la reprise après erreur. `api-integration.spec.ts` vérifie le contrat entre le service d’accès aux données et les handlers MSW. Ces tests sont inclus dans la suite Vitest exécutée par `npm run check:ci`.
