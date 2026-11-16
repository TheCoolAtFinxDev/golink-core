import { ChangeDetectorRef, Component, NgZone, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, Validators } from '@angular/forms';

interface LinkInfo {
  id: string;
  shortCode: string;
  title: string;
  description?: string | null;
  amountMinor?: number | null;
  currency: string;
  allowedRails: string[];
  recipientName?: string | null;
  expiresAt?: string | null;
  status: string;
}

interface PaymentResult {
  paymentId: string;
  status: string;
  rail?: string;
  amountMinor: number;
  currency: string;
}

// Mobile-money approvals happen on the payer's phone; keep checking for a while.
const POLL_INTERVAL_MS = 3000;
const POLL_TIMEOUT_MS = 3 * 60 * 1000;
const FINAL_STATUSES = ['SUCCEEDED', 'FAILED', 'CANCELLED'];

/** "12.5" → 1250; anything that isn't a positive amount with at most 2 decimals → null. */
export function toMinorUnits(value: unknown): number | null {
  const text = String(value ?? '').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null;
  const minor = Math.round(Number(text) * 100);
  return minor > 0 ? minor : null;
}

@Component({
  selector: 'app-pay-page',
  templateUrl: './pay-page.component.html',
  styleUrls: ['./pay-page.component.scss'],
  standalone: false,
})
export class PayPageComponent implements OnInit, OnDestroy {
  loading = true;
  submitting = false;
  error = '';
  linkInfo: LinkInfo | null = null;
  result: PaymentResult | null = null;
  polling = false;
  pollTimedOut = false;
  private pollTimer?: ReturnType<typeof setTimeout>;
  private pollStartedAt = 0;

  readonly railOptions = [
    { value: 'MPESA',   label: 'M-PESA', icon: 'ri-smartphone-line' },
    { value: 'ECOCASH', label: 'EcoCash', icon: 'ri-smartphone-line' },
    { value: 'CARD',    label: 'Card', icon: 'ri-bank-card-line' },
    { value: 'EFT',     label: 'EFT / Bank', icon: 'ri-building-2-line' },
  ];

  readonly form = this.fb.group({
    selectedRail: ['', Validators.required],
    payerName: ['', Validators.required],
    payerPhone: [''],
    payerEmail: [''],
    // Entered in major units (e.g. 12.50); converted to minor units on submit.
    amount: ['', Validators.pattern(/^\d+(\.\d{1,2})?$/)],
    bankCode: [''],
    accountNumber: [''],
    debitAuthorised: [false],
    pan: [''],
    expiryMMYY: [''],
    cvv: [''],
  });

  shortCode = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly http: HttpClient,
    private readonly fb: FormBuilder,
    private readonly cdr: ChangeDetectorRef,
    private readonly zone: NgZone,
  ) {}

  ngOnInit(): void {
    this.shortCode = this.route.snapshot.paramMap.get('shortCode') ?? '';
    this.loadLink();
  }

  ngOnDestroy(): void {
    clearTimeout(this.pollTimer);
  }

  loadLink(): void {
    this.loading = true;
    this.http.get<LinkInfo>(`/api/pay/${this.shortCode}`).subscribe({
      next: (link) => {
        this.zone.run(() => {
          this.linkInfo = link;
          this.loading = false;
          // Open-amount links need an amount; fixed-amount links don't show the field.
          this.form.get('amount')!.setValidators(
            link.amountMinor ? [] : [Validators.required, Validators.pattern(/^\d+(\.\d{1,2})?$/)],
          );
          this.form.get('amount')!.updateValueAndValidity();
          this.cdr.detectChanges();
        });
      },
      error: (err) => {
        this.zone.run(() => {
          this.error = err?.error?.message ?? err?.message ?? 'Payment link not found or expired.';
          this.loading = false;
          this.cdr.detectChanges();
        });
      },
    });
  }

  get availableRails(): typeof this.railOptions {
    if (!this.linkInfo?.allowedRails?.length) return this.railOptions;
    return this.railOptions.filter((r) => this.linkInfo!.allowedRails.includes(r.value));
  }

  get selectedRail(): string { return this.form.get('selectedRail')?.value ?? ''; }
  get isMobileRail(): boolean { return this.selectedRail === 'MPESA' || this.selectedRail === 'ECOCASH'; }
  get isCardRail(): boolean { return this.selectedRail === 'CARD'; }
  get isEftRail(): boolean { return this.selectedRail === 'EFT'; }
  get isFinal(): boolean { return !!this.result && FINAL_STATUSES.includes(this.result.status); }
  get hasFixedAmount(): boolean { return !!(this.linkInfo?.amountMinor); }
  get displayAmount(): string {
    const amt = this.linkInfo?.amountMinor ?? toMinorUnits(this.form.get('amount')?.value) ?? 0;
    return `${(Number(amt) / 100).toFixed(2)} ${this.linkInfo?.currency ?? ''}`;
  }

  selectRail(rail: string): void {
    this.form.get('selectedRail')?.setValue(rail);

    const phone = this.form.get('payerPhone')!;
    const pan = this.form.get('pan')!;
    const expiry = this.form.get('expiryMMYY')!;
    const bankCode = this.form.get('bankCode')!;
    const accountNumber = this.form.get('accountNumber')!;
    const debitAuthorised = this.form.get('debitAuthorised')!;

    [phone, pan, expiry, bankCode, accountNumber, debitAuthorised].forEach(c => c.clearValidators());

    if (this.isMobileRail) {
      phone.setValidators(Validators.required);
    }
    if (rail === 'CARD') {
      pan.setValidators([Validators.required, Validators.pattern(/^\d{12,19}$/)]);
      expiry.setValidators([Validators.required, Validators.pattern(/^\d{4}$/)]);
    }

    if (rail === 'EFT') {
      bankCode.setValidators([Validators.required, Validators.pattern(/^\s*\d{3}\s?\d{3}\s*$/)]);
      accountNumber.setValidators([Validators.required, Validators.pattern(/^[\d\s]{6,20}$/)]);
      debitAuthorised.setValidators(Validators.requiredTrue);
    }

    [phone, pan, expiry, bankCode, accountNumber, debitAuthorised].forEach(c => c.updateValueAndValidity());
  }

  pay(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.submitting = true;
    this.error = '';

    if (this.isCardRail) {
      this.initiateCard3ds();
      return;
    }

    const v = this.form.getRawValue();
    const payer: Record<string, unknown> = { name: v.payerName! };
    if (v.payerPhone) payer['phone'] = v.payerPhone;
    if (v.payerEmail) payer['email'] = v.payerEmail;
    if (this.isEftRail) {
      payer['bankCode'] = (v.bankCode ?? '').replace(/\s/g, '');
      payer['accountNumber'] = (v.accountNumber ?? '').replace(/\s/g, '');
      payer['debitAuthorised'] = v.debitAuthorised === true;
    }

    const body: Record<string, unknown> = { rail: v.selectedRail, payer };
    if (!this.hasFixedAmount) body['amountMinor'] = toMinorUnits(v.amount);

    this.http.post<PaymentResult>(`/api/pay/${this.shortCode}/submit`, body).subscribe({
      next: (res) => {
        this.result = res;
        this.submitting = false;
        if (this.isMobileRail && !this.isFinal) this.startPolling();
      },
      error: (err) => { this.error = this.message(err) || 'Payment failed. Please try again.'; this.submitting = false; },
    });
  }

  private startPolling(): void {
    this.polling = true;
    this.pollTimedOut = false;
    this.pollStartedAt = Date.now();
    this.scheduleCheck();
  }

  private scheduleCheck(): void {
    this.pollTimer = setTimeout(() => this.checkStatus(), POLL_INTERVAL_MS);
  }

  private checkStatus(): void {
    if (!this.result) return;
    this.http.get<PaymentResult>(`/api/pay/${this.shortCode}/payments/${this.result.paymentId}`).subscribe({
      next: (res) => this.zone.run(() => {
        this.result = { ...this.result!, ...res };
        this.afterCheck();
      }),
      // A transient error shouldn't end the wait; keep trying until the timeout.
      error: () => this.zone.run(() => this.afterCheck()),
    });
  }

  private afterCheck(): void {
    if (this.isFinal) {
      this.polling = false;
    } else if (Date.now() - this.pollStartedAt >= POLL_TIMEOUT_MS) {
      this.polling = false;
      this.pollTimedOut = true;
    } else {
      this.scheduleCheck();
    }
    this.cdr.detectChanges();
  }

  private message(err: { error?: { message?: unknown } }): string {
    const msg = err?.error?.message;
    return Array.isArray(msg) ? msg.join(', ') : typeof msg === 'string' ? msg : '';
  }

  private initiateCard3ds(): void {
    const v = this.form.getRawValue();

    // Use a native form POST so the browser performs a real page navigation.
    // document.write() from an async fetch callback triggers Chrome's parser-blocking
    // intervention, which silently prevents iVeri's auto-submit <script> from running.
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = `/api/pay/${this.shortCode}/init-card`;
    form.style.display = 'none';

    const addField = (name: string, value: string) => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = name;
      input.value = value;
      form.appendChild(input);
    };

    addField('pan', (v.pan ?? '').replace(/\s/g, ''));
    addField('expiryMMYY', v.expiryMMYY ?? '');
    if (v.cvv) addField('cvv', v.cvv);
    if (v.payerName) addField('payerName', v.payerName);
    if (v.payerEmail) addField('payerEmail', v.payerEmail);
    if (!this.hasFixedAmount) addField('amountMinor', String(toMinorUnits(v.amount) ?? ''));

    sessionStorage.setItem('gk_last_shortcode', this.shortCode);
    document.body.appendChild(form);
    form.submit();
  }
}
