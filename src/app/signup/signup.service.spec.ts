import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SignupService } from './signup.service';

describe('SignupService', () => {
  let service: SignupService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(SignupService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('posts the typed signup contract', () => {
    const payload = {
      firstName: 'Osborne',
      lastName: 'Aigbiremolen',
      email: 'osborne@example.com',
    };

    let id = '';
    service.register(payload).subscribe((response) => {
      id = response.id;
    });

    const req = http.expectOne('/api/signup');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ id: 'reg-1', status: 'registered' });
    expect(id).toBe('reg-1');
  });
});
