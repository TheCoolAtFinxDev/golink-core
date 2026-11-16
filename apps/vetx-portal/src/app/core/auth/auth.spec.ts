import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, UrlTree, provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { authInterceptor } from './auth.interceptor';
import { clientGuard, staffGuard } from './guards';
import { TokenStorageService } from './token-storage.service';

function runGuard(guard: typeof staffGuard) {
  return TestBed.runInInjectionContext(() => guard({} as never, {} as never));
}

describe('route guards', () => {
  it('sends a signed-out staff user to the staff login', () => {
    const result = runGuard(staffGuard) as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(result)).toBe('/admin/login');
  });

  it('lets a staff user with a token through', () => {
    TestBed.inject(TokenStorageService).setStaffToken('staff-token');
    expect(runGuard(staffGuard)).toBe(true);
  });

  it('does not accept a staff token for the client portal', () => {
    TestBed.inject(TokenStorageService).setStaffToken('staff-token');
    const result = runGuard(clientGuard) as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(result)).toBe('/client/login');
  });
});

describe('authInterceptor', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()],
    });
    const tokens = TestBed.inject(TokenStorageService);
    tokens.setStaffToken('staff-token');
    tokens.setClientToken('client-token');
    return { http: TestBed.inject(HttpClient), backend: TestBed.inject(HttpTestingController) };
  }

  it.each([
    ['/api/admin/clients', 'Bearer staff-token'],
    ['/api/staff-auth/me', 'Bearer staff-token'],
    ['/api/client-portal/kyc-cases', 'Bearer client-token'],
    ['/api/client-auth/me', 'Bearer client-token'],
    ['/api/client-auth/oidc/callback', null],
    ['/api/client-auth/accept-invite', null],
    ['/api/health/ready', null],
  ])('%s gets authorization %s', (url, expected) => {
    const { http, backend } = setup();
    http.get(url).subscribe();
    const req = backend.expectOne(url);
    expect(req.request.headers.get('Authorization')).toBe(expected);
    req.flush({});
  });
});
