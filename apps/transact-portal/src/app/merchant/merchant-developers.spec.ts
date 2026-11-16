import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { MerchantContextService } from './merchant-context.service';
import { MerchantDevelopersComponent } from './pages/developers.component';

describe('MerchantDevelopersComponent', () => {
  function create(role: 'ADMIN' | 'VIEWER') {
    TestBed.configureTestingModule({
      imports: [MerchantDevelopersComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    TestBed.inject(MerchantContextService).me.set({
      id: 'u1', merchantId: 'm1', email: 'a@b.co', name: 'A', role,
      merchant: { name: 'Acme', slug: 'acme', status: 'ACTIVE', kybStatus: 'APPROVED' },
    });
    const fixture = TestBed.createComponent(MerchantDevelopersComponent);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/merchant-portal/api-keys').flush([]);
    http.expectOne('/api/merchant-portal/webhooks').flush([]);
    fixture.detectChanges();
    return { fixture, http };
  }

  beforeEach(() => sessionStorage.clear());

  it('shows no create form to viewers', () => {
    const { fixture } = create('VIEWER');
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('You have view access');
    expect(el.querySelector('form')).toBeNull();
  });

  it('reveals a new key once, then reloads the list', () => {
    const { fixture, http } = create('ADMIN');
    const c = fixture.componentInstance;
    c.keyName = 'Shop';
    c.createKey();
    http.expectOne('/api/merchant-portal/api-keys').flush({ client: { id: 'k1', name: 'Shop' }, rawKey: 'glk_test_abc' });
    expect(c.revealed()).toEqual({ label: 'API key “Shop”', value: 'glk_test_abc' });
    http.expectOne('/api/merchant-portal/api-keys').flush([]);
  });

  it('subscribes to all events with "*" by default', () => {
    const { fixture, http } = create('ADMIN');
    const c = fixture.componentInstance;
    c.hookUrl = 'https://shop.example/hook';
    c.createWebhook();
    const req = http.expectOne((r) => r.method === 'POST' && r.url === '/api/merchant-portal/webhooks');
    expect(req.request.body).toEqual({ url: 'https://shop.example/hook', events: ['*'] });
  });
});
