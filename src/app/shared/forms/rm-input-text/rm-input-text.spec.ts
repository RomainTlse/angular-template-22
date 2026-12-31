import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, FormField, required } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';

import { translocoTestingModule } from '../../../../testing/transloco-testing';
import { RmInputText } from './rm-input-text';

@Component({
  imports: [FormField, RmInputText],
  template: `
    <rm-input-text
      [formField]="contactForm.name"
      inputId="contact-name"
      label="Nom"
      description="Saisissez votre nom complet."
    />
  `,
})
class InputTextHost {
  readonly model = signal({ name: '' });
  readonly contactForm = form(this.model, (path) => required(path.name, { message: 'Indiquez votre nom.' }));
}

describe('RmInputText', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [translocoTestingModule()] });
  });
  it('binds its value to Signal Forms and presents accessible validation feedback', () => {
    const fixture = TestBed.createComponent(InputTextHost);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const input = host.querySelector<HTMLInputElement>('input');
    const label = host.querySelector<HTMLLabelElement>('label[for="contact-name"]');
    if (!input || !label) {
      throw new Error('Le champ texte et son label doivent être rendus.');
    }

    expect(label.textContent).toContain('Nom');
    expect(input.required).toBe(true);
    expect(input.getAttribute('aria-describedby')).toBe('contact-name-description');
    expect(host.textContent).not.toContain('Indiquez votre nom.');

    (fixture.debugElement.query(By.directive(RmInputText)).componentInstance as RmInputText).focus();
    expect(document.activeElement).toBe(input);

    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.textContent).toContain('Indiquez votre nom.');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe('contact-name-description contact-name-errors');

    input.value = 'Romain';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.model().name).toBe('Romain');
  });
});
