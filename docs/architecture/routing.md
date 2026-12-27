# Routing et navigation

## Structure

```text
src/app/
├── app.routes.ts                      # routes racines
├── core/
│   ├── layout/main-layout/            # navigation principale et zone de contenu
│   └── routing/
│       ├── guards/page-guards.ts      # point d'extension des guards
│       └── services/app-title-strategy.ts
└── features/
    ├── about/
    │   ├── about.routes.ts            # exemple chargé avec loadChildren
    │   └── pages/about/
    ├── home/pages/home/               # exemple chargé avec loadComponent
    └── not-found/pages/not-found/     # page 404
```

## Conventions de routes

- Les URL sont en minuscules, en kebab-case et sans barre finale (`/a-propos`). Le code (dossiers, classes) reste en anglais.
- Toutes les pages sont chargées à la demande et s'affichent dans `MainLayout`.
- Une page isolée utilise `loadComponent`. Une fonctionnalité qui a, ou aura, plusieurs routes expose un fichier `<feature>.routes.ts` chargé avec `loadChildren`.
- Une fonctionnalité n'est pas importée statiquement depuis `app.routes.ts` ou depuis une autre fonctionnalité, sinon elle rejoint le bundle initial.
- Chaque page déclare un `title`.

## Redirections et page 404

- Une redirection est toujours déclarée pour une adresse précise, avec `pathMatch: 'full'` (exemple : `/home` vers `/`).
- Une adresse inconnue n'est pas redirigée : la route `**` affiche la page 404 et conserve l'URL saisie. Elle doit rester la dernière route.

## Titres

Le `title` d'une route contient seulement le nom de la page. `AppTitleStrategy` met à jour le titre du document à chaque navigation, sous la forme `Page | Angular Template`. Le nom de l'application se modifie dans cette classe et dans `src/index.html`.

## Guards

Le template n'implémente ni authentification ni droits. `pageGuards` est un tableau vide appliqué par `canActivateChild` à toutes les pages fonctionnelles ; la page 404 reste hors de ce groupe. Pour un guard commun à toutes les pages, l'ajouter à ce tableau. Pour une seule fonctionnalité, utiliser `canMatch` ou `canActivate` sur sa route.

Un guard côté navigateur guide la navigation, mais ne protège pas les données : les contrôles d'accès doivent être faits par le serveur.

## Navigation et accessibilité

- Naviguer avec un élément `<a routerLink="...">`, jamais avec un clic sur un `div` ou un bouton. Les boutons sont réservés aux actions.
- Donner aux liens un texte compréhensible hors contexte.
- Dans un menu, signaler la page courante avec `ariaCurrentWhenActive="page"` en plus du style. La route `/` utilise `[routerLinkActiveOptions]="{ exact: true }"`.
- Chaque page commence par un seul titre `h1`. L'élément `main` est fourni par le layout : ne pas en ajouter dans les pages.
- Après un changement de page, le layout place le focus sur `main`. Un changement de paramètres ou d'ancre ne déplace pas le focus.
- Le lien « Aller au contenu » permet de passer la navigation au clavier.
- Avec `<base href="/">`, un lien `href="#ancre"` pointe vers la page d'accueil. Utiliser `routerLink` avec `fragment`.

## Ajouter une page

1. Créer le composant dans `features/<feature>/pages/<page>/`.
2. Déclarer la route avec son `title` dans le groupe des pages de `app.routes.ts`, ou dans `<feature>.routes.ts`.
3. Ajouter une entrée dans `links` (`main-layout.ts`) si la page doit figurer au menu.
4. Compléter `app.routes.spec.ts`.

La fonctionnalité `about` est l'exemple minimal à copier.

## Accès direct et hébergement

Le serveur de développement renvoie `index.html` pour les routes Angular. En production, le serveur doit faire de même :

- **Apache (hébergement mutualisé OVH, par exemple)** : `public/.htaccess` est copié dans le build. Envoyer aussi ce fichier caché lors du déploiement.
- **Autre serveur** : configurer un repli équivalent vers `index.html`.

Pour un déploiement dans un sous-dossier, adapter à la fois `--base-href`, `RewriteBase` et le chargement de la configuration runtime.

La page 404 est rendue par Angular : le serveur répond donc avec le statut HTTP `200`. Un vrai statut `404` nécessiterait un rendu côté serveur ou des règles serveur propres à chaque route.

## Vérification

- `npm test` : routes, titres, redirections, 404, liens et focus.
- `npm run test:e2e` : accès direct, rechargement et navigation dans le navigateur.
- `npm run build:prod` : la liste « Lazy chunk files » doit contenir les pages.
