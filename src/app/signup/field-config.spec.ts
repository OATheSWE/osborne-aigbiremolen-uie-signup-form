import { FormBuilder } from '@angular/forms';
import { buildSignupForm, firstInvalidField, SIGNUP_FIELDS, signupPayloadFrom } from './field-config';

describe('signup field config', () => {
  const fb = new FormBuilder();

  it('builds a control for every declared field', () => {
    const form = buildSignupForm(fb);
    for (const field of SIGNUP_FIELDS) {
      expect(form.controls[field.name]).toBeTruthy();
    }
  });

  it('rejects an incomplete form and points at the first invalid field', () => {
    const form = buildSignupForm(fb);
    form.controls.firstName.setValue('Osborne');
    expect(form.invalid).toBe(true);
    expect(firstInvalidField(form)?.name).toBe('lastName');
  });

  it('accepts typical UK names and a well-formed email', () => {
    const form = buildSignupForm(fb);
    form.setValue({
      firstName: "Mary-Jane",
      lastName: "O'Neill",
      email: 'mary.jane@example.com',
    });
    expect(form.valid).toBe(true);
  });

  it('normalises payload values before they leave the form', () => {
    const form = buildSignupForm(fb);
    form.setValue({
      firstName: '  Osborne  ',
      lastName: 'Aigbiremolen',
      email: '  Osborne.A@Example.com ',
    });

    expect(signupPayloadFrom(form)).toEqual({
      firstName: 'Osborne',
      lastName: 'Aigbiremolen',
      email: 'osborne.a@example.com',
    });
  });
});
