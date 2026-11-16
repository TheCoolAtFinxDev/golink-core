import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { MerchantContextService } from './merchant-context.service';
import { MerchantTeamComponent } from './pages/team.component';

const members = [
  { id: 'u1', email: 'me@a.co', name: 'Me', role: 'ADMIN', status: 'ACTIVE', inviteExpiresAt: null, createdAt: '' },
  { id: 'u2', email: 'p@a.co', name: 'Pending', role: 'VIEWER', status: 'PENDING', inviteExpiresAt: '2026-12-01T00:00:00Z', createdAt: '' },
];

describe('MerchantTeamComponent', () => {
  function create(role: 'ADMIN' | 'VIEWER') {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [MerchantTeamComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    TestBed.inject(MerchantContextService).me.set({
      id: 'u1', merchantId: 'm1', email: 'me@a.co', name: 'Me', role,
      merchant: { name: 'Acme', slug: 'acme', status: 'ACTIVE', kybStatus: 'APPROVED' },
    });
    const fixture = TestBed.createComponent(MerchantTeamComponent);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/merchant-portal/team').flush(members);
    fixture.detectChanges();
    return { fixture, http, el: fixture.nativeElement as HTMLElement };
  }

  it('offers no actions on your own row', () => {
    const { el } = create('ADMIN');
    const myRow = [...el.querySelectorAll('tbody tr')].find((r) => r.textContent?.includes('me@a.co'))!;
    expect(myRow.querySelectorAll('button, select').length).toBe(0);
  });

  it('gives viewers a read-only list', () => {
    const { el } = create('VIEWER');
    expect(el.querySelector('form')).toBeNull();
    expect(el.querySelectorAll('tbody button, tbody select').length).toBe(0);
  });

  it('re-sends a pending invite as a new link', () => {
    const { fixture, http } = create('ADMIN');
    fixture.componentInstance.resend(members[1] as never);
    const req = http.expectOne('/api/merchant-portal/team/invite');
    expect(req.request.body).toEqual({ email: 'p@a.co', name: 'Pending', role: 'VIEWER' });
    req.flush({ merchantUserId: 'u2', email: 'p@a.co', inviteUrl: 'https://x/accept-invite?token=t', expiresAt: '2026-12-01T00:00:00Z' });
    expect(fixture.componentInstance.invited()?.inviteUrl).toContain('token=t');
    http.expectOne('/api/merchant-portal/team').flush(members);
  });
});
