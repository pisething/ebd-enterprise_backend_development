import { Component, effect, input, output, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { FormField } from '../../models/form-field';
import { initialFormValues, serializeFormValues } from '../../utils/form-values';

@Component({
  selector: 'ebd-form',
  imports: [FormsModule],
  templateUrl: './dynamic-form.html',
  styleUrl: './dynamic-form.css',
})
export class DynamicFormComponent {
  readonly fields = input.required<readonly FormField[]>();
  readonly initial = input<Record<string, unknown>>({});
  readonly busy = input(false);
  readonly caption = input('Save');
  readonly saved = output<Record<string, unknown>>();

  protected readonly visiblePassword = signal<string | null>(null);
  protected readonly values = signal<Record<string, string>>({});

  constructor() {
    effect(() => {
      this.values.set(initialFormValues(this.fields(), this.initial()));
    });
  }

  protected togglePassword(key: string): void {
    this.visiblePassword.update((current) => (current === key ? null : key));
  }

  protected change(key: string, value: string | number | null): void {
    this.values.update((values) => ({ ...values, [key]: value == null ? '' : String(value) }));
  }

  protected submit(form: NgForm): void {
    if (form.invalid || this.busy()) return;
    this.saved.emit(serializeFormValues(this.fields(), this.values()));
  }
}
