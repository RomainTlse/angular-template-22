import { ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { FormValueControl, ValidationError } from '@angular/forms/signals';
import { TranslocoPipe } from '@jsverse/transloco';
import { DatePicker } from 'primeng/datepicker';

import { RmFormField } from '../rm-form-field/rm-form-field';
import { FormValidationMessages } from '../utils/form-validation-messages';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePicker, FormsModule, RmFormField, TranslocoPipe],
  selector: 'rm-date-picker',
  templateUrl: './rm-date-picker.html',
})
export class RmDatePicker implements FormValueControl<Date | null> {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly formValidationMessages = inject(FormValidationMessages);
  readonly dateFormat = input('');
  readonly description = input('');
  readonly disabled = input(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly inputId = input.required<string>();
  readonly invalid = input(false);
  readonly label = input.required<string>();
  readonly maxDate = input<Date | undefined>();
  readonly minDate = input<Date | undefined>();
  readonly name = input('');
  readonly placeholder = input('');
  readonly readonly = input(false);
  readonly required = input(false);
  readonly showClear = input(true);
  readonly showIcon = input(true);
  readonly showErrors = computed(() => this.invalid() && this.touched());
  readonly touch = output<void>();
  readonly touched = input(false);
  readonly value = model<Date | null>(null);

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
  readonly datePickerPassThrough = computed(() => ({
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

  protected updateValue(value: Date | null): void {
    this.value.set(value);
  }
}
