import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, Router, UrlTree, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { MerchantApiService } from './merchant-api.service';
import { MerchantSessionService, jwtExpiry } from './merchant-session.service';
import { merchantAuthGuard } from './merchant.guard';
import { MerchantCallbackComponent } from './pages/callback.component';
import { s256 } from './pkce';

const user = { id: 'u1', merchantId: 'm1', email: 'a@b.co', role: 'ADMIN' as const };
const b64 = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, '');
const tokenExpiringIn = (seconds: number) => `${b64({ alg: 'HS256' })}.${b64({ exp: Math.floor(Date.now() / 1000) + seconds })}.sig`;

describe('merchant session', () => {
  beforeEach(() => sessionStorage.clear());

  it('reads exp from the token', () => {
    const t = tokenExpiringIn(60);
    expect(Math.abs(jwtExpiry(t) - (Date.now() + 60_000))).toBeLessThan(2000);
  });

  it('treats an expired token as signed out and drops it', () => {
    const session = TestBed.inject(MerchantSessionService);
    session.start(tokenExpiringIn(-5), user);
    expect(session.isActive()).toBe(false);
    expect(sessionStorage.getItem('glk_merchant_session')).toBeNull();
  });

  it('keeps the merchant session apart from the staff token', () => {
    const session = TestBed.inject(MerchantSessionService);
    sessionStorage.setItem('token', 'staff-token');
    session.start(tokenExpiringIn(600), user);
    session.clear();
    expect(sessionStorage.getItem('token')).toBe('staff-token');
  });

  it('computes a known S256 challenge (RFC 7636 appendix B)', async () => {
    expect(await s256('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk')).toBe('E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM');
  });
});

describe('MerchantApiService', () => {
  let http: HttpTestingController;
  let api: MerchantApiService;
  let session: MerchantSessionService;
  let router: Router;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    http = TestBed.inject(HttpTestingController);
    api = TestBed.inject(MerchantApiService);
    session = TestBed.inject(MerchantSessionService);
    router = TestBed.inject(Router);
  });

  it('sends the merchant token, never the staff token', () => {
    sessionStorage.setItem('token', 'staff-token');
    session.start(tokenExpiringIn(600), user);
    api.me().subscribe();
    const req = http.expectOne('/api/merchant-auth/me');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${session.token}`);
  });

  it('signs out of the merchant area only on 401', () => {
    sessionStorage.setItem('token', 'staff-token');
    session.start(tokenExpiringIn(600), user);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    api.me().subscribe({ error: () => undefined });
    http.expectOne('/api/merchant-auth/me').flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(session.isActive()).toBe(false);
    expect(sessionStorage.getItem('token')).toBe('staff-token');
    expect(navigate).toHaveBeenCalledWith(['/merchant/login'], { queryParams: { expired: 1 } });
  });
});

describe('merchant guard', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('sends signed-out users to the merchant login', () => {
    const result = TestBed.runInInjectionContext(() => merchantAuthGuard({} as never, {} as never));
    expect((result as UrlTree).toString()).toBe('/merchant/login');
  });

  it('lets an active session through', () => {
    TestBed.inject(MerchantSessionService).start(tokenExpiringIn(600), user);
    expect(TestBed.runInInjectionContext(() => merchantAuthGuard({} as never, {} as never))).toBe(true);
  });
});

describe('MerchantCallbackComponent', () => {
  function create(query: Record<string, string>) {
    TestBed.configureTestingModule({
      imports: [MerchantCallbackComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: new Map(Object.entries(query)) } } },
      ],
    });
    const fixture = TestBed.createComponent(MerchantCallbackComponent);
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => sessionStorage.clear());

  it('completes sign-in with the verifier saved by the login page', () => {
    sessionStorage.setItem('glk_merchant_pending_login', JSON.stringify({ verifier: 'v'.repeat(43), nonce: 'n'.repeat(43) }));
    const fixture = create({ code: 'c', state: 's' });
    const http = TestBed.inject(HttpTestingController);
    const req = http.expectOne('/api/merchant-auth/oidc/callback');
    expect(req.request.body).toEqual({ code: 'c', state: 's', codeVerifier: 'v'.repeat(43) });
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    req.flush({ token: tokenExpiringIn(600), user });
    expect(TestBed.inject(MerchantSessionService).isActive()).toBe(true);
    expect(fixture.componentInstance.error()).toBeNull();
  });

  it('refuses to complete a sign-in this browser did not start', () => {
    const fixture = create({ code: 'c', state: 's' });
    TestBed.inject(HttpTestingController).expectNone('/api/merchant-auth/oidc/callback');
    expect(fixture.componentInstance.error()).toMatch(/started in another browser/);
  });
});
