import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'rm-form-field',
  templateUrl: './rm-form-field.html',
})
export class RmFormField {
  readonly description = input('');
  readonly errorMessages = input<readonly string[]>([]);
  readonly group = input(false);
  readonly hasErrors = computed(() => this.showErrors() && this.errorMessages().length > 0);
  readonly inputId = input.required<string>();
  readonly label = input.required<string>();
  readonly required = input(false);
  readonly showErrors = input(false);
  readonly describedBy = computed(() => {
    const ids: string[] = [];

    if (this.description().trim()) {
      ids.push(`${this.inputId()}-description`);
    }
    if (this.hasErrors()) {
      ids.push(`${this.inputId()}-errors`);
    }

    return ids.join(' ') || null;
  });
}
