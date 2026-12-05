import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Signup } from './signup';

describe('Signup', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Signup],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('renders the three required questions', async () => {
    const fixture = TestBed.createComponent(Signup);
    await fixture.whenStable();
    const labels = [...fixture.nativeElement.querySelectorAll('label')].map((el) => el.textContent?.trim());
    expect(labels).toEqual(['First name', 'Last name', 'Email address']);
  });

  it('keeps focus on the first invalid field when the form is empty', async () => {
    const fixture = TestBed.createComponent(Signup);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const first = fixture.nativeElement.querySelector('#signup-firstName') as HTMLInputElement;
    expect(fixture.nativeElement.textContent).toContain('Enter your first name.');
    expect(document.activeElement).toBe(first);
  });

  it('submits a normalised payload and shows the success state', async () => {
    const fixture = TestBed.createComponent(Signup);
    await fixture.whenStable();
    const component = fixture.componentInstance;

    component.form.setValue({
      firstName: '  Osborne  ',
      lastName: 'Aigbiremolen',
      email: 'Osborne@Example.com',
    });
    fixture.nativeElement.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const req = http.expectOne('/api/signup');
    expect(req.request.body).toEqual({
      firstName: 'Osborne',
      lastName: 'Aigbiremolen',
      email: 'osborne@example.com',
    });
    req.flush({ id: 'reg-1', status: 'registered' });
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('#signup-success-title')?.textContent).toContain(
      'Account created',
    );
  });

  it('blocks a second submit while a request is in flight', async () => {
    const fixture = TestBed.createComponent(Signup);
    await fixture.whenStable();
    const component = fixture.componentInstance;
    component.form.setValue({
      firstName: 'Osborne',
      lastName: 'Aigbiremolen',
      email: 'osborne@example.com',
    });

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    http.expectOne('/api/signup').flush({ id: 'reg-1', status: 'registered' });
    await fixture.whenStable();
  });

  it('shows a service error without echoing the payload', async () => {
    const fixture = TestBed.createComponent(Signup);
    await fixture.whenStable();
    const component = fixture.componentInstance;
    component.form.setValue({
      firstName: 'Osborne',
      lastName: 'Aigbiremolen',
      email: 'osborne@fail.example',
    });
    fixture.nativeElement.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    http.expectOne('/api/signup').flush({ error: 'upstream_unavailable' }, { status: 500, statusText: 'Error' });
    await fixture.whenStable();

    const banner = fixture.nativeElement.querySelector('#signup-error') as HTMLElement;
    expect(banner.textContent).toContain('unavailable');
    expect(banner.textContent).not.toContain('osborne@fail.example');
  });
});
