import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { buildSignupForm, firstInvalidField, SIGNUP_FIELDS, signupPayloadFrom } from './field-config';
import { FormField } from './form-field';
import { messageForHttpFailure } from './http-error';
import { SignupService } from './signup.service';
import type { SignupStatus } from './signup.types';

@Component({
  selector: 'app-signup',
  imports: [ReactiveFormsModule, FormField],
  templateUrl: './signup.html',
  styleUrl: './signup.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Signup {
  private readonly signupService = inject(SignupService);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly injector = inject(Injector);

  readonly fields = SIGNUP_FIELDS;
  readonly form = buildSignupForm(inject(FormBuilder));
  protected readonly submitted = signal(false);
  protected readonly status = signal<SignupStatus>('idle');
  protected readonly errorMessage = signal('');
  private readonly successHeading = viewChild<ElementRef<HTMLHeadingElement>>('successHeading');

  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (this.status() === 'submitting') {
      return;
    }

    const payload = signupPayloadFrom(this.form);
    this.form.patchValue(payload, { emitEvent: false });
    this.submitted.set(true);
    this.form.markAllAsTouched();
    this.form.updateValueAndValidity();

    if (this.form.invalid) {
      afterNextRender(() => this.focusFirstInvalid(), { injector: this.injector });
      return;
    }

    this.status.set('submitting');
    this.errorMessage.set('');

    this.signupService.register(payload).subscribe({
      next: () => this.onSuccess(),
      error: (error: unknown) => this.onFailure(error),
    });
  }

  protected retry(): void {
    this.status.set('idle');
    this.errorMessage.set('');
  }

  private onSuccess(): void {
    this.status.set('success');
    afterNextRender(() => this.successHeading()?.nativeElement.focus(), { injector: this.injector });
  }

  private onFailure(error: unknown): void {
    this.status.set('error');
    this.errorMessage.set(messageForHttpFailure(error));
    afterNextRender(() => this.focusBanner(), { injector: this.injector });
  }

  private focusFirstInvalid(): void {
    const field = firstInvalidField(this.form);
    if (!field) {
      return;
    }
    const root = this.host.nativeElement as HTMLElement;
    const control = root.querySelector<HTMLElement>(`#signup-${field.name}`);
    control?.focus();
  }

  private focusBanner(): void {
    const root = this.host.nativeElement as HTMLElement;
    root.querySelector<HTMLElement>('#signup-error')?.focus();
  }
}
