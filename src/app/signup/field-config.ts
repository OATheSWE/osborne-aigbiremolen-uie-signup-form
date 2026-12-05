import { FormBuilder, FormControl, FormGroup, Validators, type ValidatorFn } from '@angular/forms';
import type { SignupFieldName, SignupPayload } from './signup.types';
import { normaliseEmail, normaliseName } from './normalise';

export type FieldControlType = 'text' | 'email';

export interface SignupField {
  readonly name: SignupFieldName;
  readonly label: string;
  readonly controlType: FieldControlType;
  readonly autocomplete: string;
  readonly hint?: string;
  readonly validators: readonly ValidatorFn[];
  readonly errors: Readonly<Record<string, string>>;
}

export interface SignupForm {
  firstName: FormControl<string>;
  lastName: FormControl<string>;
  email: FormControl<string>;
}

const NAME_PATTERN = /^[\p{L}][\p{L}\s'-]*$/u;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const NAME_SHAPE_ERRORS = {
  minlength: 'Use at least 2 characters.',
  maxlength: 'Use 60 characters or fewer.',
  pattern: 'Use letters, spaces, hyphens or apostrophes.',
} as const;

export const SIGNUP_FIELDS: readonly SignupField[] = [
  {
    name: 'firstName',
    label: 'First name',
    controlType: 'text',
    autocomplete: 'given-name',
    validators: [
      Validators.required,
      Validators.minLength(2),
      Validators.maxLength(60),
      Validators.pattern(NAME_PATTERN),
    ],
    errors: {
      required: 'Enter your first name.',
      ...NAME_SHAPE_ERRORS,
    },
  },
  {
    name: 'lastName',
    label: 'Last name',
    controlType: 'text',
    autocomplete: 'family-name',
    validators: [
      Validators.required,
      Validators.minLength(2),
      Validators.maxLength(60),
      Validators.pattern(NAME_PATTERN),
    ],
    errors: {
      required: 'Enter your last name.',
      ...NAME_SHAPE_ERRORS,
    },
  },
  {
    name: 'email',
    label: 'Email address',
    controlType: 'email',
    autocomplete: 'email',
    hint: 'We’ll send a confirmation to this address.',
    validators: [Validators.required, Validators.email, Validators.pattern(EMAIL_PATTERN)],
    errors: {
      required: 'Enter an email address.',
      email: 'Enter an email address in the correct format, like name@example.com.',
      pattern: 'Enter an email address in the correct format, like name@example.com.',
    },
  },
];

export function buildSignupForm(fb: FormBuilder): FormGroup<SignupForm> {
  const controls = Object.fromEntries(
    SIGNUP_FIELDS.map((field) => [field.name, fb.nonNullable.control('', [...field.validators])]),
  ) as unknown as SignupForm;

  return new FormGroup(controls);
}

export function signupPayloadFrom(form: FormGroup<SignupForm>): SignupPayload {
  const raw = form.getRawValue();
  return {
    firstName: normaliseName(raw.firstName),
    lastName: normaliseName(raw.lastName),
    email: normaliseEmail(raw.email),
  };
}

export function firstInvalidField(form: FormGroup<SignupForm>): SignupField | undefined {
  return SIGNUP_FIELDS.find((field) => form.controls[field.name].invalid);
}
