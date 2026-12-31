import { ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { FormValueControl, ValidationError } from '@angular/forms/signals';
import { TranslocoPipe } from '@jsverse/transloco';
import { Select } from 'primeng/select';

import { RmFormField } from '../rm-form-field/rm-form-field';
import { FormValidationMessages } from '../utils/form-validation-messages';
import type { RmSelectOption } from '../rm-select/rm-select';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RmFormField, Select, TranslocoPipe],
  selector: 'rm-multi-select',
  templateUrl: './rm-multi-select.html',
})
export class RmMultiSelect<TValue> implements FormValueControl<TValue[]> {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly formValidationMessages = inject(FormValidationMessages);
  readonly description = input('');
  readonly disabled = input(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly filter = input(false);
  readonly inputId = input.required<string>();
  readonly invalid = input(false);
  readonly label = input.required<string>();
  readonly name = input('');
  readonly options = input<RmSelectOption<TValue>[]>([]);
  readonly placeholder = input('');
  readonly readonly = input(false);
  readonly required = input(false);
  readonly showClear = input(true);
  readonly showErrors = computed(() => this.invalid() && this.touched());
  readonly touch = output<void>();
  readonly touched = input(false);
  readonly value = model<TValue[]>([]);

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
  readonly multiSelectPassThrough = computed(() => ({
    label: {
      'aria-describedby': this.describedBy() ?? undefined,
      'aria-invalid': this.showErrors() ? 'true' : undefined,
    },
  }));

  focus(options?: FocusOptions): void {
    this.host.nativeElement.querySelector<HTMLElement>('[role="combobox"]')?.focus(options);
  }

  protected updateValue(value: TValue[] | null): void {
    this.value.set(value ?? []);
  }
}
