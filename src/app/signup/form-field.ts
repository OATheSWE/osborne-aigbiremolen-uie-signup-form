import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  effect,
  inject,
  input,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { merge } from 'rxjs';
import type { SignupField } from './field-config';

@Component({
  selector: 'app-form-field',
  imports: [ReactiveFormsModule],
  templateUrl: './form-field.html',
  styleUrl: './form-field.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormField {
  readonly field = input.required<SignupField>();
  readonly control = input.required<FormControl<string>>();
  readonly submitted = input(false);

  private readonly cdr = inject(ChangeDetectorRef);

  constructor() {
    effect((onCleanup) => {
      const control = this.control();
      this.submitted();
      const sub = merge(control.statusChanges, control.valueChanges, control.events).subscribe(() =>
        this.cdr.markForCheck(),
      );
      onCleanup(() => sub.unsubscribe());
    });
  }

  get controlId(): string {
    return `signup-${this.field().name}`;
  }

  get hintId(): string {
    return `${this.controlId}-hint`;
  }

  get errorId(): string {
    return `${this.controlId}-error`;
  }

  get showError(): boolean {
    const control = this.control();
    return control.invalid && (control.touched || this.submitted());
  }

  get describedBy(): string | null {
    const ids: string[] = [];
    if (this.field().hint) {
      ids.push(this.hintId);
    }
    if (this.showError) {
      ids.push(this.errorId);
    }
    return ids.length ? ids.join(' ') : null;
  }

  get errorMessage(): string {
    const errors = this.control().errors;
    if (!errors) {
      return '';
    }

    const messages = this.field().errors;
    const key = Object.keys(errors).find((errorKey) => messages[errorKey]);
    return key ? messages[key] : 'Check this field.';
  }
}
