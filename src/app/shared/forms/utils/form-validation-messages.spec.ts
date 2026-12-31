import { getFormValidationMessages } from './form-validation-messages';

describe('getFormValidationMessages', () => {
  it('uses the supplied user-facing message when one is available', () => {
    expect(getFormValidationMessages([{ kind: 'required', message: 'Indiquez votre nom.' }], (key) => key)).toEqual([
      'Indiquez votre nom.',
    ]);
  });

  it('uses the translation key for known validation errors', () => {
    expect(getFormValidationMessages([{ kind: 'required' }, { kind: 'email' }], (key) => key)).toEqual([
      'forms.validation.required',
      'forms.validation.email',
    ]);
  });

  it('does not expose unknown error details when there is no user-facing message', () => {
    expect(getFormValidationMessages([{ kind: 'internal-error' }], (key) => key)).toEqual(['forms.validation.invalid']);
  });
});
