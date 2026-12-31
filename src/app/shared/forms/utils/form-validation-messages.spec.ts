import { getFormValidationMessages } from './form-validation-messages';

describe('getFormValidationMessages', () => {
  it('uses the supplied user-facing message when one is available', () => {
    expect(getFormValidationMessages([{ kind: 'required', message: 'Indiquez votre nom.' }])).toEqual([
      'Indiquez votre nom.',
    ]);
  });

  it('uses a French default message for known validation errors', () => {
    expect(getFormValidationMessages([{ kind: 'required' }, { kind: 'email' }])).toEqual([
      'Ce champ est obligatoire.',
      'Saisissez une adresse e-mail valide.',
    ]);
  });

  it('does not expose unknown error details when there is no user-facing message', () => {
    expect(getFormValidationMessages([{ kind: 'internal-error' }])).toEqual(['La valeur saisie est invalide.']);
  });
});
