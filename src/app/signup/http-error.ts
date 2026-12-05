import { HttpErrorResponse } from '@angular/common/http';

export function messageForHttpFailure(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'Something went wrong. Try again.';
  }

  if (error.status === 0) {
    return 'We could not reach the server. Check your connection and try again.';
  }

  if (error.status >= 500) {
    return 'The service is unavailable just now. Try again in a moment.';
  }

  return 'We could not create the account. Check your details and try again.';
}
