import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { demoSignupInterceptor } from './demo-signup.interceptor';
import { SignupService } from './signup.service';

describe('demoSignupInterceptor', () => {
  let service: SignupService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([demoSignupInterceptor]))],
    });
    service = TestBed.inject(SignupService);
  });

  it('returns 200 with the registered contract', async () => {
    const response = await firstValueFrom(
      service.register({
        firstName: 'Osborne',
        lastName: 'Aigbiremolen',
        email: 'osborne@example.com',
      }),
    );

    expect(response.status).toBe('registered');
    expect(response.id.length).toBeGreaterThan(0);
  });

  it('returns 500 for the reserved fail.example domain', async () => {
    await expect(
      firstValueFrom(
        service.register({
          firstName: 'Osborne',
          lastName: 'Aigbiremolen',
          email: 'osborne@fail.example',
        }),
      ),
    ).rejects.toMatchObject({ status: 500 });
  });
});
