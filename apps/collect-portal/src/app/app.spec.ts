import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { App } from './app';
import { CollectApi } from './collect-api';
import { minorUnits } from './workspace';

describe('Collect portal session', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
  });
  afterEach(() => { TestBed.inject(HttpTestingController).verify(); sessionStorage.clear(); });

  it('renders the Collect shell without a starter page', async () => {
    const fixture = TestBed.createComponent(App); await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('GoLink');
    expect(fixture.nativeElement.textContent).not.toContain('Welcome collect-portal');
  });

  it('loads permissions from the server and clears identity on sign out', async () => {
    const api = TestBed.inject(CollectApi), http = TestBed.inject(HttpTestingController);
    const login = api.login('operator@test.invalid', 'test-password');
    http.expectOne('/api/auth/login').flush({ accessToken: 'test-token' });
    await Promise.resolve();
    const me = http.expectOne('/api/auth/me');
    expect(me.request.headers.get('Authorization')).toBe('Bearer test-token');
    me.flush({ id: 'u', email: 'operator@test.invalid', memberships: [
      { role: 'OPERATOR', organization: { id: 'a', name: 'A', code: 'A' } },
      { role: 'VIEWER', organization: { id: 'b', name: 'B', code: 'B' } },
    ] });
    await login;
    expect(api.canWrite('a')).toBe(true); expect(api.canWrite('b')).toBe(false); expect(api.canWrite('foreign')).toBe(false);
    api.clear(); expect(api.session()).toBeNull(); expect(sessionStorage.getItem('collect.session')).toBeNull();
  });

  it('does not restore identity from a response arriving after sign out', async () => {
    sessionStorage.setItem('collect.session', 'test-token');
    const api = TestBed.inject(CollectApi), http = TestBed.inject(HttpTestingController);
    const loading = api.loadSession(); const rejected = expect(loading).rejects.toThrow('Session changed');
    api.clear(); http.expectOne('/api/auth/me').flush({ id: 'u', memberships: [] });
    await rejected; expect(api.session()).toBeNull();
  });

  it.each([['0.01', 1], ['12.34', 1234], ['12.3', 1230], ['21474836.47', 2147483647], ['0', null], ['-1', null], ['1.005', null], ['1e3', null], ['21474836.48', null]])('converts %s without silently rounding', (input, expected) => {
    expect(minorUnits(input as string)).toBe(expected);
  });
});
