import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import type { SignupPayload, SignupResponse } from './signup.types';

function isSignupPost(url: string, method: string): boolean {
  return method === 'POST' && url.includes('/api/signup');
}

export const demoSignupInterceptor: HttpInterceptorFn = (req, next) => {
  if (!isSignupPost(req.url, req.method)) {
    return next(req);
  }

  const body = req.body as SignupPayload | null;
  const email = typeof body?.email === 'string' ? body.email : '';

  if (email.toLowerCase().endsWith('@fail.example')) {
    return throwError(
      () =>
        new HttpErrorResponse({
          status: 500,
          statusText: 'Error',
          url: req.url,
          error: { error: 'upstream_unavailable' },
        }),
    );
  }

  const response: SignupResponse = {
    id: crypto.randomUUID(),
    status: 'registered',
  };

  return of(new HttpResponse({ status: 200, body: response }));
};
