import { ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { FormValueControl, ValidationError } from '@angular/forms/signals';
import { AutoComplete } from 'primeng/autocomplete';
import type { AutoCompleteCompleteEvent } from 'primeng/autocomplete';

import { RmFormField } from '../rm-form-field/rm-form-field';
import { FormValidationMessages } from '../utils/form-validation-messages';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AutoComplete, FormsModule, RmFormField],
  selector: 'rm-autocomplete',
  templateUrl: './rm-autocomplete.html',
})
export class RmAutocomplete<TValue> implements FormValueControl<TValue | null> {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly formValidationMessages = inject(FormValidationMessages);
  readonly delay = input(300);
  readonly description = input('');
  readonly disabled = input(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly forceSelection = input(true);
  readonly inputId = input.required<string>();
  readonly invalid = input(false);
  readonly label = input.required<string>();
  readonly minQueryLength = input(1);
  readonly name = input('');
  readonly optionLabel = input<string | ((option: TValue) => string)>();
  readonly placeholder = input('');
  readonly readonly = input(false);
  readonly required = input(false);
  readonly searchRequested = output<AutoCompleteCompleteEvent>();
  readonly showClear = input(true);
  readonly showErrors = computed(() => this.invalid() && this.touched());
  readonly suggestions = input<TValue[]>([]);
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
  readonly inputPassThrough = computed(() => ({
    pcInputText: {
      root: {
        'aria-describedby': this.describedBy() ?? undefined,
        'aria-invalid': this.showErrors() ? 'true' : undefined,
      },
    },
  }));

  focus(options?: FocusOptions): void {
    this.host.nativeElement.querySelector<HTMLInputElement>('input')?.focus(options);
  }

  protected updateValue(value: TValue | null): void {
    this.value.set(value);
  }
}
