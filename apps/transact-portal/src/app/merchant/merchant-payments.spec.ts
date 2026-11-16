import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { MerchantPaymentsService, formatMinor, statusBadge } from './merchant-payments.service';
import { MerchantPaymentsComponent } from './pages/payments.component';

describe('merchant payments helpers', () => {
  it('formats minor units with two decimals', () => {
    expect(formatMinor(123450, 'LSL')).toBe('LSL 1,234.50');
    expect(formatMinor(5, 'LSL')).toBe('LSL 0.05');
  });

  it('maps statuses to badge colours', () => {
    expect(statusBadge('SUCCEEDED')).toContain('success');
    expect(statusBadge('FAILED')).toContain('danger');
    expect(statusBadge('PENDING')).toContain('warning');
  });
});

describe('MerchantPaymentsComponent', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [MerchantPaymentsComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
  });

  it('sends whole-day inclusive date bounds and drops empty filters', () => {
    const fixture = TestBed.createComponent(MerchantPaymentsComponent);
    const c = fixture.componentInstance;
    c.fromDate = '2026-11-01';
    c.toDate = '2026-11-02';
    c.filters = { q: '', status: 'FAILED', rail: '' };
    const q = c.query();
    expect(new Date(q.from!).getTime()).toBe(new Date('2026-11-01T00:00:00').getTime());
    expect(new Date(q.to!).getTime()).toBe(new Date('2026-11-02T23:59:59.999').getTime());

    c.go(1);
    const req = TestBed.inject(HttpTestingController).expectOne((r) => r.url === '/api/merchant-portal/payments');
    expect(req.request.params.get('status')).toBe('FAILED');
    expect(req.request.params.has('rail')).toBe(false);
    expect(req.request.params.has('q')).toBe(false);
    req.flush({ items: [], total: 0, page: 1, pageSize: 25 });
    expect(c.total()).toBe(0);
  });

  it('exports with the same filters', () => {
    const service = TestBed.inject(MerchantPaymentsService);
    service.exportCsv({ status: 'SUCCEEDED', q: '' }).subscribe();
    const req = TestBed.inject(HttpTestingController).expectOne((r) => r.url === '/api/merchant-portal/payments/export');
    expect(req.request.params.get('status')).toBe('SUCCEEDED');
    expect(req.request.responseType).toBe('text');
  });
});
