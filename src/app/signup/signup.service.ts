import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import type { SignupPayload, SignupResponse } from './signup.types';

@Injectable({ providedIn: 'root' })
export class SignupService {
  private readonly http = inject(HttpClient);

  register(payload: SignupPayload): Observable<SignupResponse> {
    return this.http.post<SignupResponse>('/api/signup', payload);
  }
}
