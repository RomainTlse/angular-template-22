import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, FormField, required } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';

import { translocoTestingModule } from '../../../../testing/transloco-testing';
import { RmAutocomplete } from './rm-autocomplete';

@Component({
  imports: [FormField, RmAutocomplete],
  template: `
    <rm-autocomplete
      [formField]="contactForm.city"
      inputId="contact-city"
      label="Ville"
      description="Choisissez une ville dans la liste."
      [suggestions]="cities"
      [delay]="0"
      optionLabel="name"
    />
  `,
})
class AutocompleteHost {
  readonly cities = [{ name: 'Toulouse' }, { name: 'Lyon' }];
  readonly model = signal<{ city: { name: string } | null }>({ city: null });
  readonly contactForm = form(this.model, (path) => required(path.city, { message: 'Choisissez une ville.' }));
}

describe('RmAutocomplete', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [translocoTestingModule()] });
  });
  it('connects the PrimeNG combobox to Signal Forms and accessible field messages', () => {
    const fixture = TestBed.createComponent(AutocompleteHost);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const input = host.querySelector<HTMLInputElement>('input[role="combobox"]');
    const label = host.querySelector<HTMLLabelElement>('label[for="contact-city"]');
    if (!input || !label) {
      throw new Error('L’autocomplete et son label doivent être rendus.');
    }

    expect(input.id).toBe('contact-city');
    expect(label.textContent).toContain('Ville');
    expect(input.required).toBe(true);
    expect(input.getAttribute('aria-describedby')).toBe('contact-city-description');

    (
      fixture.debugElement.query(By.directive(RmAutocomplete)).componentInstance as RmAutocomplete<{
        name: string;
      }>
    ).focus();
    expect(document.activeElement).toBe(input);

    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.textContent).toContain('Choisissez une ville.');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe('contact-city-description contact-city-errors');
  });

  it('updates the Signal Forms model when a suggestion is selected', async () => {
    const fixture = TestBed.createComponent(AutocompleteHost);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const input = host.querySelector<HTMLInputElement>('input[role="combobox"]');
    if (!input) {
      throw new Error('L’autocomplete doit être rendu.');
    }

    input.value = 'Tou';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();

    const option = document.body.querySelector<HTMLElement>('[role="option"]');
    if (!option) {
      throw new Error('La suggestion correspondante doit être affichée.');
    }

    option.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.model().city).toEqual({ name: 'Toulouse' });
  });
});
