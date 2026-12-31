# Internationalisation

## Langues et chargement

L’application utilise Transloco 8 avec deux langues disponibles : français (`fr`, langue par défaut) et anglais (`en`). Les dictionnaires JSON sont servis depuis `public/i18n/` et chargés à la demande par `TranslocoHttpLoader`. Au démarrage, la dernière langue choisie est restaurée depuis `localStorage` (`app-language`) ; si la préférence n’est pas disponible ou invalide, le français est utilisé.

Le bouton drapeau du layout, placé à côté du bouton de thème, affiche la langue active et permet de basculer entre le français et l’anglais sans rechargement. Son nom accessible traduit indique la langue vers laquelle le bouton basculera ; le changement met à jour l’attribut `lang` de `<html>` et mémorise le choix. L’application continue à fonctionner avec le français par défaut si le stockage local du navigateur est bloqué.

## Organisation des clés

Les clés sont regroupées par usage (`navigation`, `pages`, `forms`, `errors`, `notifications`, `primeng`). Les textes visibles dans les templates et services doivent provenir des dictionnaires, pas être écrits en dur dans une nouvelle fonctionnalité. Utiliser le pipe `transloco` dans les templates et `TranslocoService.translate()` dans les services.

Pour ajouter une langue :

1. Ajouter son code à `APP_LANGUAGES` dans `src/app/core/i18n/i18n.config.ts` et adapter le contrôle de changement de langue dans le layout si plus de deux langues sont proposées.
2. Créer `public/i18n/<code>.json` en conservant les mêmes clés et types que `fr.json` et `en.json`.
3. Ajouter le mapping de locale dans `provideTranslocoLocale` de `src/app/app.config.ts`.
4. Ajouter la langue dans la configuration Transloco et vérifier la parité avec `npm run test:scripts`.
5. Ajouter ou adapter les tests UI et les tests de formatage pour la nouvelle langue.

## Formats régionaux et PrimeNG

`@jsverse/transloco-locale` relie la langue active aux locales `fr-FR` et `en-GB`, aux devises EUR et GBP, et fournit les pipes `translocoDate`, `translocoDecimal`, `translocoCurrency` et `translocoPercent`. Les dates métier restent des objets `Date` ou des valeurs ISO ; leur formatage localisé doit être fait à l’affichage, pas dans les modèles API.

PrimeNG reçoit le dictionnaire `primeng` à chaque changement de langue. Il contient les libellés de calendrier, filtres, sélections et attributs ARIA ; le `DatePicker` partagé utilise aussi les formats et placeholders issus du dictionnaire actif. Les étiquettes des options métier (`label`) doivent être fournies par la fonctionnalité dans la langue active.

## Tests et règles

- `npm run test:scripts` vérifie que les deux dictionnaires ont la même structure, les mêmes clés et les mêmes types.
- Les tests unitaires couvrent la mise à jour des titres, des notifications, des messages d’erreur et de validation.
- Le test Playwright vérifie le basculement par le bouton drapeau, le titre, `html[lang]` et la persistance après rechargement.
- Les traductions personnalisées données directement comme message de validation restent inchangées par défaut. Préférer les messages génériques traduits, ou résoudre explicitement les messages métier dans la fonctionnalité.

La langue est un paramètre d’affichage, pas une préférence de sécurité. Aucune information sensible n’est stockée dans les dictionnaires.
