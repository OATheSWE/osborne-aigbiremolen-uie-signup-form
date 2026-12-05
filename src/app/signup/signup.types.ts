export type SignupFieldName = 'firstName' | 'lastName' | 'email';

export interface SignupPayload {
  firstName: string;
  lastName: string;
  email: string;
}

export interface SignupResponse {
  id: string;
  status: 'registered';
}

export type SignupStatus = 'idle' | 'submitting' | 'success' | 'error';
