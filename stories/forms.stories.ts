import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import type { AutoCompleteCompleteEvent } from 'primeng/autocomplete';

import preview from '../.storybook/preview';
import {
  RmAutocomplete,
  RmCheckbox,
  RmDatePicker,
  RmInputText,
  RmMultiSelect,
  RmRadioButton,
  RmSelect,
  RmTextarea,
} from '../src/app/shared/forms';
import type { RmRadioOption, RmSelectOption } from '../src/app/shared/forms';

interface City {
  name: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormField,
    RmAutocomplete,
    RmCheckbox,
    RmDatePicker,
    RmInputText,
    RmMultiSelect,
    RmRadioButton,
    RmSelect,
    RmTextarea,
  ],
  standalone: true,
  template: `
    <main class="min-h-screen bg-rm-page p-6 text-rm-ink">
      <section class="mx-auto grid max-w-xl gap-6 rounded-rm-card bg-rm-surface p-6 shadow-rm-sm">
        <div>
          <h1>Contrôles de formulaire</h1>
          <p class="text-rm-secondary">Exemples de champs partagés avec Angular Signal Forms.</p>
        </div>

        <rm-input-text
          [formField]="profileForm.name"
          inputId="storybook-name"
          label="Nom complet"
          autocomplete="name"
          description="Saisissez votre prénom et votre nom."
          placeholder="Ex. Romain Montaut"
        />

        <rm-autocomplete
          [formField]="profileForm.city"
          inputId="storybook-city"
          label="Ville"
          [suggestions]="citySuggestions()"
          optionLabel="name"
          description="Commencez à saisir puis choisissez une ville."
          placeholder="Rechercher une ville"
          (searchRequested)="searchCities($event)"
        />

        <rm-select
          [formField]="profileForm.plan"
          inputId="storybook-plan"
          label="Formule"
          [options]="plans"
          [filter]="true"
          description="Choisissez la formule souhaitée."
        />

        <rm-multi-select
          [formField]="profileForm.interests"
          inputId="storybook-interests"
          label="Centres d’intérêt"
          [options]="interests"
          [filter]="true"
          description="Vous pouvez choisir plusieurs options."
        />

        <rm-date-picker
          [formField]="profileForm.startDate"
          inputId="storybook-start-date"
          label="Date souhaitée"
          [minDate]="minimumDate"
          description="La date est représentée par un objet JavaScript Date."
        />

        <rm-checkbox
          [formField]="profileForm.acceptedTerms"
          inputId="storybook-accepted-terms"
          label="J’accepte les conditions d’utilisation"
          description="Cette case est liée à une valeur booléenne."
        />

        <rm-radio-button
          [formField]="profileForm.contactPreference"
          inputId="storybook-contact-preference"
          label="Mode de contact préféré"
          [options]="contactPreferences"
        />

        <rm-textarea
          [formField]="profileForm.notes"
          inputId="storybook-notes"
          label="Notes complémentaires"
          [rows]="4"
          [maxLength]="350"
          [autoResize]="true"
        />

        <p class="text-sm text-rm-secondary">
          Les messages de validation apparaissent après interaction avec le champ.
        </p>
      </section>
    </main>
  `,
})
class FormControlsStory {
  readonly cities: City[] = [{ name: 'Albi' }, { name: 'Bordeaux' }, { name: 'Lyon' }, { name: 'Toulouse' }];
  readonly contactPreferences: RmRadioOption<string>[] = [
    { label: 'E-mail', value: 'email' },
    { label: 'Téléphone', value: 'phone' },
  ];
  readonly citySuggestions = signal<City[]>([]);
  readonly interests: RmSelectOption<string>[] = [
    { label: 'Cuisine', value: 'cuisine' },
    { label: 'Voyage', value: 'voyage' },
    { label: 'Photographie', value: 'photographie' },
  ];
  readonly minimumDate = new Date(2026, 0, 1);
  readonly model = signal<{
    acceptedTerms: boolean;
    city: City | null;
    contactPreference: string | null;
    interests: string[];
    name: string;
    notes: string;
    plan: string | null;
    startDate: Date | null;
  }>({
    acceptedTerms: false,
    city: null,
    contactPreference: null,
    interests: [],
    name: '',
    notes: '',
    plan: null,
    startDate: null,
  });
  readonly plans: RmSelectOption<string>[] = [
    { label: 'Essentielle', value: 'essential' },
    { label: 'Complète', value: 'complete' },
    { label: 'Personnalisée', value: 'custom' },
  ];
  readonly profileForm = form(this.model, (path) => {
    required(path.name, { message: 'Saisissez votre nom.' });
    required(path.city, { message: 'Sélectionnez une ville.' });
    required(path.plan, { message: 'Choisissez une formule.' });
    required(path.startDate, { message: 'Choisissez une date.' });
    required(path.contactPreference, { message: 'Choisissez un mode de contact.' });
  });

  protected searchCities(event: AutoCompleteCompleteEvent): void {
    const query = event.query.trim().toLocaleLowerCase('fr');
    this.citySuggestions.set(this.cities.filter((city) => city.name.toLocaleLowerCase('fr').includes(query)));
  }
}

const meta = preview.meta({
  title: 'Formulaires/Contrôles partagés',
  component: FormControlsStory,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Les contrôles partagés rm- encapsulent les conventions d’accessibilité et se lient à une FieldTree avec `[formField]`.',
      },
    },
  },
});

export const TousLesControles = meta.story({});
