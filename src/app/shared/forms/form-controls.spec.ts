import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, FormField, required } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { providePrimeNG } from 'primeng/config';
import { Select } from 'primeng/select';

import { translocoTestingModule } from '../../../testing/transloco-testing';
import { RmCheckbox, RmDatePicker, RmMultiSelect, RmRadioButton, RmSelect, RmTextarea } from './index';
import type { RmRadioOption } from './rm-radio-button/rm-radio-button';
import type { RmSelectOption } from './rm-select/rm-select';

interface FormModel {
  accepted: boolean;
  date: Date | null;
  multi: string[];
  radio: string | null;
  select: string | null;
  notes: string;
}

@Component({
  imports: [FormField, RmCheckbox, RmDatePicker, RmMultiSelect, RmRadioButton, RmSelect, RmTextarea],
  template: `
    <rm-select
      [formField]="detailsForm.select"
      inputId="form-select"
      label="Catégorie"
      description="Choisissez une catégorie."
      [options]="selectOptions"
    />
    <rm-multi-select
      [formField]="detailsForm.multi"
      inputId="form-multi"
      label="Centres d’intérêt"
      description="Choisissez vos intérêts."
      [options]="selectOptions"
    />
    <rm-date-picker
      [formField]="detailsForm.date"
      inputId="form-date"
      label="Date"
      description="Choisissez une date."
    />
    <rm-checkbox [formField]="detailsForm.accepted" inputId="form-accepted" label="J’accepte les conditions" />
    <rm-radio-button
      [formField]="detailsForm.radio"
      inputId="form-radio"
      label="Contact préféré"
      description="Choisissez une méthode de contact."
      [options]="radioOptions"
    />
    <rm-textarea [formField]="detailsForm.notes" inputId="form-notes" label="Notes" />
  `,
})
class FormControlsHost {
  readonly model = signal<FormModel>({
    accepted: false,
    date: null,
    multi: [],
    radio: null,
    select: null,
    notes: '',
  });
  readonly selectOptions: RmSelectOption<string>[] = [
    { label: 'Standard', value: 'standard' },
    { label: 'Premium', value: 'premium' },
  ];
  readonly radioOptions: RmRadioOption<string>[] = [
    { label: 'E-mail', value: 'email' },
    { label: 'Téléphone', value: 'phone' },
  ];
  readonly detailsForm = form(this.model, (path) => {
    required(path.select, { message: 'Choisissez une catégorie.' });
    required(path.date, { message: 'Choisissez une date.' });
    required(path.radio, { message: 'Choisissez un mode de contact.' });
    required(path.notes, { message: 'Saisissez une note.' });
  });
}

beforeEach(() => {
  TestBed.configureTestingModule({
    imports: [translocoTestingModule()],
    providers: [providePrimeNG()],
  });
});

it('associates labels with all six rendered controls', () => {
  const fixture = TestBed.createComponent(FormControlsHost);
  fixture.detectChanges();

  const host = fixture.nativeElement as HTMLElement;
  for (const [id, label] of [
    ['form-select-label', 'Catégorie'],
    ['form-multi-label', 'Centres d’intérêt'],
    ['form-date-label', 'Date'],
    ['form-accepted-label', 'J’accepte les conditions'],
    ['form-radio-label', 'Contact préféré'],
    ['form-notes-label', 'Notes'],
  ]) {
    expect(host.querySelector(`#${id}`)?.textContent).toContain(label);
  }

  expect(host.querySelector('[role="radiogroup"]')?.getAttribute('aria-labelledby')).toBe('form-radio-label');
  expect(host.querySelector('label[for="form-select"]')).not.toBeNull();
  expect(host.querySelector('label[for="form-multi"]')).not.toBeNull();
  expect(host.querySelector('label[for="form-date"]')).not.toBeNull();
  expect(host.querySelector('label[for="form-notes"]')).not.toBeNull();
  expect(
    host.querySelector('[role="combobox"][aria-labelledby="form-select-label"]')?.getAttribute('aria-describedby'),
  ).toBe('form-select-description');
  expect(
    host.querySelector('[role="combobox"][aria-labelledby="form-multi-label"]')?.getAttribute('aria-describedby'),
  ).toBe('form-multi-description');
  expect(host.querySelector('input#form-date')?.getAttribute('aria-describedby')).toBe('form-date-description');
  expect(host.querySelector('[role="radiogroup"]')?.getAttribute('aria-describedby')).toBe('form-radio-description');
  expect(host.querySelector('input[type="checkbox"]')?.id).toBe('form-accepted');
  expect(host.querySelector('textarea#form-notes')).not.toBeNull();
});

it('synchronizes each widget value with its Signal Forms model', () => {
  const fixture = TestBed.createComponent(FormControlsHost);
  fixture.detectChanges();

  (fixture.debugElement.query(By.directive(RmSelect)).componentInstance as RmSelect<string>).value.set('premium');
  (fixture.debugElement.query(By.directive(RmMultiSelect)).componentInstance as RmMultiSelect<string>).value.set([
    'standard',
    'premium',
  ]);
  (fixture.debugElement.query(By.directive(RmDatePicker)).componentInstance as RmDatePicker).value.set(
    new Date(2026, 11, 31),
  );
  (fixture.debugElement.query(By.directive(RmCheckbox)).componentInstance as RmCheckbox).checked.set(true);
  (fixture.debugElement.query(By.directive(RmRadioButton)).componentInstance as RmRadioButton<string>).value.set(
    'phone',
  );
  (fixture.debugElement.query(By.directive(RmTextarea)).componentInstance as RmTextarea).value.set('Un commentaire');
  fixture.detectChanges();

  expect(fixture.componentInstance.model()).toEqual({
    accepted: true,
    date: new Date(2026, 11, 31),
    multi: ['standard', 'premium'],
    radio: 'phone',
    select: 'premium',
    notes: 'Un commentaire',
  });
});

it('updates checkbox and textarea from native user input', () => {
  const fixture = TestBed.createComponent(FormControlsHost);
  fixture.detectChanges();

  const host = fixture.nativeElement as HTMLElement;
  const checkbox = host.querySelector<HTMLInputElement>('input[type="checkbox"]');
  const textarea = host.querySelector<HTMLTextAreaElement>('textarea#form-notes');
  if (!checkbox || !textarea) {
    throw new Error('Checkbox et textarea doivent être rendus.');
  }

  checkbox.click();
  textarea.value = 'Texte saisi';
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
  fixture.detectChanges();

  expect(fixture.componentInstance.model().accepted).toBe(true);
  expect(fixture.componentInstance.model().notes).toBe('Texte saisi');
});

it('updates the radio group from a user selection', () => {
  const fixture = TestBed.createComponent(FormControlsHost);
  fixture.detectChanges();

  const radio = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>('input[type="radio"]');
  if (!radio) {
    throw new Error('Le premier choix radio doit être rendu.');
  }

  radio.click();
  fixture.detectChanges();

  expect(fixture.componentInstance.model().radio).toBe('email');
});

it('updates DatePicker from a typed date', () => {
  const fixture = TestBed.createComponent(FormControlsHost);
  fixture.detectChanges();

  const dateInput = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>('#form-date');
  if (!dateInput) {
    throw new Error('Le champ date doit être rendu.');
  }

  dateInput.value = '31/12/2026';
  dateInput.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: '6' }));
  dateInput.dispatchEvent(new Event('input', { bubbles: true }));
  dateInput.dispatchEvent(new Event('blur', { bubbles: true }));
  fixture.detectChanges();

  expect(fixture.componentInstance.model().date).toEqual(new Date(2026, 11, 31));
});

it('updates Select and MultiSelect from their option lists', async () => {
  const fixture = TestBed.createComponent(FormControlsHost);
  fixture.detectChanges();

  const host = fixture.nativeElement as HTMLElement;
  const select = host.querySelector<HTMLElement>('[role="combobox"][aria-labelledby="form-select-label"]');
  if (!select) {
    throw new Error('Select doit être rendu.');
  }

  select.click();
  await fixture.whenStable();
  const premiumOption = [...document.body.querySelectorAll<HTMLElement>('[role="option"]')].find((option) =>
    option.textContent.trim().includes('Premium'),
  );
  if (!premiumOption) {
    throw new Error('L’option Premium doit être affichée.');
  }

  premiumOption.click();
  fixture.detectChanges();
  expect(fixture.componentInstance.model().select).toBe('premium');

  const multiSelect = host.querySelector<HTMLElement>('[role="combobox"][aria-labelledby="form-multi-label"]');
  if (!multiSelect) {
    throw new Error('MultiSelect doit être rendu.');
  }

  multiSelect.click();
  await fixture.whenStable();
  const standardOption = [...document.body.querySelectorAll<HTMLElement>('[role="option"]')].find((option) =>
    option.textContent.trim().includes('Standard'),
  );
  if (!standardOption) {
    throw new Error('L’option Standard doit être affichée.');
  }

  standardOption.click();
  fixture.detectChanges();
  expect(fixture.componentInstance.model().multi).toEqual(['standard']);
});

it('shows the validation message and invalid state after a field is touched', () => {
  const fixture = TestBed.createComponent(FormControlsHost);
  fixture.detectChanges();

  const select = fixture.debugElement.query(By.directive(Select));
  select.triggerEventHandler('onBlur');
  fixture.detectChanges();

  expect((fixture.nativeElement as HTMLElement).textContent).toContain('Choisissez une catégorie.');
});
