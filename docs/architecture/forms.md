# Formulaires Angular

## Choix d'architecture

Le projet utilise les **Signal Forms** natives d'Angular 22 (`@angular/forms/signals`). Les modèles métier restent dans les composants ou stores de fonctionnalité ; les contrôles partagés présentent les champs, relient leur état à l'interface et ne portent pas de logique métier.

Les contrôles personnalisés s'attachent au champ avec `[formField]` et exposent l'état fourni par Signal Forms; les composants PrimeNG restent des détails internes. Les contrôles de valeur implémentent `FormValueControl<T>`, tandis que `rm-checkbox` utilise le contrat booléen `FormCheckboxControl`. Les composants partagés sont standalone, préfixés `rm-`, rangés sous `src/app/shared/forms` et nommés sans suffixe `.component`.

## Contrôles disponibles

### `rm-input-text`

Pour une valeur textuelle :

```typescript
import { signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';

readonly model = signal({ email: '' });
readonly profileForm = form(this.model, (path) => {
  required(path.email, { message: 'Saisissez votre adresse e-mail.' });
});
```

```html
<rm-input-text
  [formField]="profileForm.email"
  inputId="profile-email"
  label="Adresse e-mail"
  type="email"
  autocomplete="email"
  description="Utilisée pour les communications liées au compte."
/>
```

`inputId` est obligatoire pour garantir une association explicite entre le label et le contrôle. `description` est optionnelle. Les propriétés `required`, `disabled`, `readonly`, `invalid`, `touched`, `name` et les erreurs sont reliées au `FieldTree`.

### `rm-autocomplete`

Pour une sélection unique d'une valeur parmi des suggestions :

```html
<rm-autocomplete
  [formField]="profileForm.city"
  inputId="profile-city"
  label="Ville"
  [suggestions]="citySuggestions()"
  optionLabel="name"
  (searchRequested)="searchCities($event)"
/>
```

La valeur du champ est l'objet sélectionné (ou `null`), et `searchRequested` transmet l'événement `AutoCompleteCompleteEvent` de PrimeNG pour charger/filtrer les suggestions. Pour une sélection multiple, utiliser `rm-multi-select` avec un modèle tableau.

### `rm-select` et `rm-multi-select`

Les options utilisent le contrat `{ label, value, disabled? }`. `rm-select` édite une valeur `T | null`; `rm-multi-select` édite un tableau `T[]` et prend en charge le filtrage, la désactivation et l'effacement.

```html
<rm-select [formField]="profileForm.plan" inputId="profile-plan" label="Formule" [options]="plans" />
<rm-multi-select
  [formField]="profileForm.interests"
  inputId="profile-interests"
  label="Centres d’intérêt"
  [options]="interests"
/>
```

PrimeNG 22 déprécie son composant `MultiSelect` autonome au profit de `Select` avec `multiple`. Le contrôle partagé `rm-multi-select` utilise cette API recommandée tout en conservant une valeur tableau.

### `rm-date-picker`

Le champ édite `Date | null`, utilise le format français `dd/mm/yy` par défaut et accepte `minDate` et `maxDate`. Les valeurs transmises au modèle restent des objets `Date`, pas des chaînes formatées.

### `rm-checkbox`

Le champ édite un booléen via le contrat Signal Forms `FormCheckboxControl` (`checked`). Le label visible est associé au contrôle PrimeNG; `readonly` empêche l’interaction en désactivant le widget.

### `rm-radio-button`

Ce composant représente un groupe de choix exclusifs et édite une valeur `T | null`. Ses options utilisent le contrat `{ label, value, disabled? }`; le conteneur expose le rôle `radiogroup` avec son nom, sa description et ses erreurs accessibles.

### `rm-textarea`

Le champ édite une chaîne et accepte les propriétés `rows`, `maxLength` et `autoResize`. Il utilise la directive `pTextarea` de PrimeNG sur un élément `textarea` natif.

## Validation et expérience utilisateur

- Déclarer les règles et leurs messages dans le schéma Signal Forms, pas dans les composants de présentation.
- Les messages de validation personnalisés sont affichés tels quels ; pour qu’ils suivent le changement de langue, ne fournissez pas de message localisé en dur. Les erreurs connues sans message utilisent les clés de traduction centralisées dans `form-validation-messages.ts` ; les erreurs inconnues utilisent un texte générique traduit.
- Les messages et l'état invalide n'apparaissent qu'après que le champ est touché et invalide. Lors de l'envoi, utiliser l'API Signal Forms de soumission pour faire apparaître les erreurs pertinentes.
- Le label est associé à l'ID du contrôle ; les descriptions et erreurs sont reliées avec `aria-describedby`. Le contrôle invalide expose aussi `aria-invalid` et PrimeNG reçoit son état visuel `invalid`.
- Les contrôles n'envoient pas de requête et ne préviennent pas les doubles soumissions : ces responsabilités restent à la fonctionnalité qui possède le formulaire.
- Ne jamais afficher directement un message serveur brut ou des détails techniques. Transformer les erreurs API en erreurs de validation et messages sûrs dans la fonctionnalité.

## Périmètre du socle

Les six contrôles Select, MultiSelect, DatePicker, Checkbox, RadioButton et Textarea sont disponibles avec les composants texte et autocomplete. Une story interactive dans `stories/forms.stories.ts` montre leur composition.

Les comportements métier, la protection des formulaires non sauvegardés, la validation asynchrone et le mapping des réponses API attendent un premier formulaire réel et un contrat backend stabilisé. Les tests d’intégration de ces contrôles sont situés dans `src/app/shared/forms/form-controls.spec.ts`; les exemples visuels sont dans Storybook.
