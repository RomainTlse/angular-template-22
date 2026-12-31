import type { ValidationError } from '@angular/forms/signals';

type FormValidationError = Pick<ValidationError.WithOptionalFieldTree, 'kind' | 'message'>;

const defaultMessages: Record<string, string> = {
  email: 'Saisissez une adresse e-mail valide.',
  max: 'La valeur est trop grande.',
  maxLength: 'La valeur est trop longue.',
  min: 'La valeur est trop petite.',
  minLength: 'La valeur est trop courte.',
  pattern: 'Le format de cette valeur est invalide.',
  required: 'Ce champ est obligatoire.',
};

export function getFormValidationMessages(errors: readonly FormValidationError[]): string[] {
  return errors.map(({ kind, message }) => {
    const userMessage = message?.trim();
    if (userMessage !== undefined && userMessage.length > 0) {
      return userMessage;
    }

    return defaultMessages[kind] ?? 'La valeur saisie est invalide.';
  });
}
