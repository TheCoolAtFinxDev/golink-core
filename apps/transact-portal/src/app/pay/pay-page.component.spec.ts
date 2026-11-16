import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute } from '@angular/router';
import { vi } from 'vitest';
import { PayPageComponent, toMinorUnits } from './pay-page.component';

const link = { id: 'l1', shortCode: 'abc', title: 'Invoice', currency: 'LSL', allowedRails: [], status: 'ACTIVE', recipientName: 'Shop', amountMinor: null };

describe('toMinorUnits', () => {
  it.each([['150', 15000], ['150.5', 15050], ['0.01', 1], [' 12.30 ', 1230]])('%s → %s', (input, out) => {
    expect(toMinorUnits(input)).toBe(out);
  });
  it.each(['', '0', '-5', '1.234', 'abc', '1,50'])('rejects %p', (input) => expect(toMinorUnits(input)).toBeNull());
});

describe('PayPageComponent', () => {
  let fixture: ComponentFixture<PayPageComponent>;
  let c: PayPageComponent;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ReactiveFormsModule],
      declarations: [PayPageComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: new Map([['shortCode', 'abc']]) } } },
      ],
    });
    fixture = TestBed.createComponent(PayPageComponent);
    c = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/api/pay/abc').flush(link);
  });

  afterEach(() => vi.useRealTimers());

  it('sends an EFT debit with the account details and authorisation, amount in minor units', () => {
    c.selectRail('EFT');
    c.form.patchValue({ payerName: 'Thabo M', bankCode: '390 161', accountNumber: '1234 567890', debitAuthorised: true, amount: '99.95' });
    c.pay();
    const req = http.expectOne('/api/pay/abc/submit');
    expect(req.request.body).toEqual({
      rail: 'EFT',
      payer: { name: 'Thabo M', bankCode: '390161', accountNumber: '1234567890', debitAuthorised: true },
      amountMinor: 9995,
    });
  });

  it("won't submit EFT until the debit is authorised", () => {
    c.selectRail('EFT');
    c.form.patchValue({ payerName: 'Thabo M', bankCode: '390161', accountNumber: '1234567890', debitAuthorised: false, amount: '10' });
    c.pay();
    http.expectNone('/api/pay/abc/submit');
  });

  it('polls a mobile-money payment until it is final', () => {
    vi.useFakeTimers();
    c.selectRail('MPESA');
    c.form.patchValue({ payerName: 'T', payerPhone: '26650000000', amount: '10' });
    c.pay();
    http.expectOne('/api/pay/abc/submit').flush({ paymentId: 'p1', status: 'PENDING', rail: 'MPESA', amountMinor: 1000, currency: 'LSL' });
    expect(c.polling).toBe(true);

    vi.advanceTimersByTime(3000);
    http.expectOne('/api/pay/abc/payments/p1').flush({ paymentId: 'p1', status: 'PROCESSING', amountMinor: 1000, currency: 'LSL' });
    vi.advanceTimersByTime(3000);
    http.expectOne('/api/pay/abc/payments/p1').flush({ paymentId: 'p1', status: 'SUCCEEDED', amountMinor: 1000, currency: 'LSL' });
    expect(c.polling).toBe(false);
    expect(c.result?.status).toBe('SUCCEEDED');
    vi.advanceTimersByTime(10_000);
    http.expectNone('/api/pay/abc/payments/p1');
  });

  it('stops waiting after the timeout without claiming failure', () => {
    vi.useFakeTimers();
    c.selectRail('ECOCASH');
    c.form.patchValue({ payerName: 'T', payerPhone: '26650000000', amount: '10' });
    c.pay();
    http.expectOne('/api/pay/abc/submit').flush({ paymentId: 'p2', status: 'PENDING', rail: 'ECOCASH', amountMinor: 1000, currency: 'LSL' });
    const start = Date.now();
    while (c.polling && Date.now() - start < 4 * 60_000) {
      vi.advanceTimersByTime(3000);
      http.match('/api/pay/abc/payments/p2').forEach((r) => r.flush({ paymentId: 'p2', status: 'PENDING', amountMinor: 1000, currency: 'LSL' }));
    }
    expect(c.pollTimedOut).toBe(true);
    expect(c.result?.status).toBe('PENDING');
  });
});
