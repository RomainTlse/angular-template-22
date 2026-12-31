import { ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { FormCheckboxControl, ValidationError } from '@angular/forms/signals';
import { Checkbox } from 'primeng/checkbox';

import { RmFormField } from '../rm-form-field/rm-form-field';
import { FormValidationMessages } from '../utils/form-validation-messages';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Checkbox, FormsModule, RmFormField],
  selector: 'rm-checkbox',
  templateUrl: './rm-checkbox.html',
})
export class RmCheckbox implements FormCheckboxControl {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly formValidationMessages = inject(FormValidationMessages);
  readonly checked = model.required<boolean>();
  readonly description = input('');
  readonly disabled = input(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly inputId = input.required<string>();
  readonly invalid = input(false);
  readonly label = input.required<string>();
  readonly name = input('');
  readonly readonly = input(false);
  readonly required = input(false);
  readonly showErrors = computed(() => this.invalid() && this.touched());
  readonly touch = output<void>();
  readonly touched = input(false);

  readonly describedBy = computed(() => {
    const ids: string[] = [];

    if (this.description().trim()) {
      ids.push(`${this.inputId()}-description`);
    }
    if (this.showErrors() && this.errorMessages().length > 0) {
      ids.push(`${this.inputId()}-errors`);
    }

    return ids.join(' ') || null;
  });
  readonly errorMessages = computed(() => this.formValidationMessages.get(this.errors()));
  readonly checkboxPassThrough = computed(() => ({
    input: {
      'aria-describedby': this.describedBy() ?? undefined,
      'aria-invalid': this.showErrors() ? 'true' : undefined,
    },
  }));

  focus(options?: FocusOptions): void {
    this.host.nativeElement.querySelector<HTMLInputElement>('input[type="checkbox"]')?.focus(options);
  }
}
