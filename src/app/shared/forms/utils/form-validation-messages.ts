import { inject, Injectable } from '@angular/core';
import type { ValidationError } from '@angular/forms/signals';
import { TranslocoService } from '@jsverse/transloco';

type FormValidationError = Pick<ValidationError.WithOptionalFieldTree, 'kind' | 'message'>;

const validationMessageKeys: Record<string, string> = {
  email: 'forms.validation.email',
  max: 'forms.validation.max',
  maxLength: 'forms.validation.maxLength',
  min: 'forms.validation.min',
  minLength: 'forms.validation.minLength',
  pattern: 'forms.validation.pattern',
  required: 'forms.validation.required',
};

export function getFormValidationMessages(
  errors: readonly FormValidationError[],
  translate: (key: string) => string,
): string[] {
  return errors.map(({ kind, message }) => {
    const userMessage = message?.trim();
    if (userMessage !== undefined && userMessage.length > 0) {
      return userMessage;
    }

    return translate(validationMessageKeys[kind] ?? 'forms.validation.invalid');
  });
}

@Injectable({ providedIn: 'root' })
export class FormValidationMessages {
  private readonly transloco = inject(TranslocoService);

  get(errors: readonly FormValidationError[]): string[] {
    this.transloco.activeLang();
    return getFormValidationMessages(errors, (key) => this.transloco.translate(key));
  }
}
