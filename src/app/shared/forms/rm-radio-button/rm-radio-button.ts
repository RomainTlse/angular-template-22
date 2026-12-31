import { ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { FormValueControl, ValidationError } from '@angular/forms/signals';
import { RadioButton } from 'primeng/radiobutton';

import { RmFormField } from '../rm-form-field/rm-form-field';
import { FormValidationMessages } from '../utils/form-validation-messages';

export interface RmRadioOption<TValue> {
  readonly disabled?: boolean;
  readonly label: string;
  readonly value: TValue;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RadioButton, RmFormField],
  selector: 'rm-radio-button',
  templateUrl: './rm-radio-button.html',
})
export class RmRadioButton<TValue> implements FormValueControl<TValue | null> {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly formValidationMessages = inject(FormValidationMessages);
  readonly description = input('');
  readonly disabled = input(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly inputId = input.required<string>();
  readonly invalid = input(false);
  readonly label = input.required<string>();
  readonly name = input('');
  readonly options = input<RmRadioOption<TValue>[]>([]);
  readonly readonly = input(false);
  readonly required = input(false);
  readonly showErrors = computed(() => this.invalid() && this.touched());
  readonly touch = output<void>();
  readonly touched = input(false);
  readonly value = model<TValue | null>(null);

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

  focus(options?: FocusOptions): void {
    this.host.nativeElement.querySelector<HTMLInputElement>('input[type="radio"]')?.focus(options);
  }

  protected optionId(index: number): string {
    return `${this.inputId()}-${index}`;
  }

  protected updateValue(value: TValue): void {
    this.value.set(value);
  }
}
