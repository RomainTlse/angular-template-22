import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonDirective } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Message } from 'primeng/message';
import { Tag } from 'primeng/tag';
import { ToggleSwitch } from 'primeng/toggleswitch';

import preview from '../.storybook/preview';

/** Exemples PrimeNG directs, sans composant d'encapsulation spécifique au projet. */
@Component({
  selector: 'rm-storybook-prime-components',
  imports: [ButtonDirective, FormsModule, InputText, Message, Tag, ToggleSwitch],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="min-h-screen bg-rm-page p-6 text-rm-ink">
      <h1>Composants PrimeNG</h1>

      <section aria-labelledby="buttons-title" class="mb-8">
        <h2 id="buttons-title">Boutons et états</h2>
        <div class="flex flex-wrap items-center gap-3">
          <button pButton type="button">Action principale</button>
          <button pButton type="button" severity="secondary" [outlined]="true">Secondaire</button>
          <button pButton type="button" severity="success" [text]="true">Valider</button>
          <button pButton type="button" severity="danger" [text]="true">Supprimer</button>
          <button pButton type="button" disabled>Indisponible</button>
        </div>
      </section>

      <section aria-labelledby="fields-title" class="mb-8 grid max-w-xl gap-5">
        <h2 id="fields-title">Champs et validation</h2>
        <div class="grid gap-2">
          <label for="storybook-email">Adresse e-mail</label>
          <input pInputText id="storybook-email" type="email" value="romain@example.com" />
        </div>
        <div class="grid gap-2">
          <label for="storybook-invalid-email">Adresse e-mail invalide</label>
          <input
            pInputText
            id="storybook-invalid-email"
            type="email"
            value="adresse-invalide"
            [invalid]="true"
            aria-invalid="true"
            aria-describedby="storybook-email-error"
          />
          <small id="storybook-email-error" class="text-rm-danger">Saisissez une adresse e-mail valide.</small>
        </div>
        <div class="flex items-center gap-3">
          <p-toggleswitch inputId="storybook-notifications" [(ngModel)]="notificationsEnabled" />
          <label for="storybook-notifications">Activer les notifications</label>
        </div>
      </section>

      <section aria-labelledby="feedback-title" class="grid gap-4">
        <h2 id="feedback-title">Retours et statuts</h2>
        <p-message severity="success">Modification enregistrée.</p-message>
        <p-message severity="error">Vérifiez les informations saisies.</p-message>
        <div class="flex flex-wrap gap-2" aria-label="Exemples de statuts">
          <p-tag severity="success" value="Succès" />
          <p-tag severity="info" value="Information" />
          <p-tag severity="warn" value="À vérifier" />
          <p-tag severity="danger" value="Erreur" />
        </div>
      </section>
    </main>
  `,
})
class PrimeNGComponents {
  protected notificationsEnabled = true;
}

const meta = preview.meta({
  title: 'Composants/PrimeNG',
  component: PrimeNGComponents,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Ces exemples consomment les composants PrimeNG directement. Les composants `rm-` sont réservés aux comportements ou compositions réellement réutilisables.',
      },
    },
  },
});

export const EtatsCourants = meta.story({});
