import { FormControl, Validators } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import { SIGNUP_FIELDS } from './field-config';
import { FormField } from './form-field';

describe('FormField', () => {
  it('associates the label, hint and error with the input', async () => {
    const fixture = TestBed.createComponent(FormField);
    const email = SIGNUP_FIELDS.find((field) => field.name === 'email');
    if (!email) {
      throw new Error('email field missing from config');
    }

    const control = new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    });

    fixture.componentRef.setInput('field', email);
    fixture.componentRef.setInput('control', control);
    fixture.componentRef.setInput('submitted', true);
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const label = fixture.nativeElement.querySelector('label') as HTMLLabelElement;
    expect(label.getAttribute('for')).toBe(input.id);
    expect(input.getAttribute('aria-describedby')).toContain('signup-email-hint');
    expect(input.getAttribute('aria-describedby')).toContain('signup-email-error');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(fixture.nativeElement.textContent).toContain('Enter an email address.');
  });
});
