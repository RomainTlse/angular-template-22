import { ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, model, output } from '@angular/core';
import type { FormValueControl, ValidationError } from '@angular/forms/signals';
import { Textarea } from 'primeng/textarea';

import { RmFormField } from '../rm-form-field/rm-form-field';
import { FormValidationMessages } from '../utils/form-validation-messages';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RmFormField, Textarea],
  selector: 'rm-textarea',
  templateUrl: './rm-textarea.html',
})
export class RmTextarea implements FormValueControl<string> {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly formValidationMessages = inject(FormValidationMessages);
  readonly autoResize = input(false);
  readonly description = input('');
  readonly disabled = input(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly inputId = input.required<string>();
  readonly invalid = input(false);
  readonly label = input.required<string>();
  readonly maxLength = input<number | undefined>();
  readonly name = input('');
  readonly placeholder = input('');
  readonly readonly = input(false);
  readonly required = input(false);
  readonly rows = input(3);
  readonly showErrors = computed(() => this.invalid() && this.touched());
  readonly touch = output<void>();
  readonly touched = input(false);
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
    this.host.nativeElement.querySelector<HTMLTextAreaElement>('textarea')?.focus(options);
  }

  protected updateValue(event: Event): void {
    this.value.set((event.target as HTMLTextAreaElement).value);
  }
}
