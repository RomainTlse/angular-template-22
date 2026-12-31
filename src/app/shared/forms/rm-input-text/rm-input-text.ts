import { ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, model, output } from '@angular/core';
import type { FormValueControl, ValidationError } from '@angular/forms/signals';
import { InputText } from 'primeng/inputtext';

import { RmFormField } from '../rm-form-field/rm-form-field';
import { FormValidationMessages } from '../utils/form-validation-messages';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [InputText, RmFormField],
  selector: 'rm-input-text',
  templateUrl: './rm-input-text.html',
})
export class RmInputText implements FormValueControl<string> {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly formValidationMessages = inject(FormValidationMessages);
  readonly autocomplete = input('off');
  readonly description = input('');
  readonly disabled = input(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly inputId = input.required<string>();
  readonly invalid = input(false);
  readonly label = input.required<string>();
  readonly name = input('');
  readonly placeholder = input('');
  readonly readonly = input(false);
  readonly required = input(false);
  readonly showErrors = computed(() => this.invalid() && this.touched());
  readonly touch = output<void>();
  readonly touched = input(false);
  readonly type = input('text');
  readonly value = model.required<string>();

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
    this.host.nativeElement.querySelector<HTMLInputElement>('input')?.focus(options);
  }

  protected updateValue(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }
}
