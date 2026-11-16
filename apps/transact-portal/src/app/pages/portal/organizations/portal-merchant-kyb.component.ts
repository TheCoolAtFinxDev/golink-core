import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import {
  KybCaseDocument,
  KybEntityType,
  KybRequirementLevel,
  MerchantKyb,
  MerchantKybStatus,
  PortalApiService,
  StartKybRequest,
} from '../shared/portal-api.service';

// Merchant KYB is decided in Golink VetX. This tab opens the merchant's case,
// lets staff record document references against its checklist and shows the
// outcome Transact mirrors (which gates live payments).
@Component({
  selector: 'app-portal-merchant-kyb',
  templateUrl: './portal-merchant-kyb.component.html',
  standalone: false,
})
export class PortalMerchantKybComponent implements OnChanges {
  @Input() merchantId = '';
  @Input() merchantName = '';
  /** Emitted when the merchant's KYB status may have changed, so the parent can reload. */
  @Output() readonly changed = new EventEmitter<void>();

  readonly entityTypes: { id: KybEntityType; label: string }[] = [
    { id: 'COMPANY', label: 'Company' },
    { id: 'SOLE_TRADER', label: 'Sole trader' },
    { id: 'PARTNERSHIP', label: 'Partnership' },
    { id: 'TRUST', label: 'Trust' },
  ];

  kyb: MerchantKyb | null = null;
  loading = false;
  saving = false;
  error = '';
  showStartForm = false;
  submittingFor: string | null = null;
  fileRef = '';
  fileNotes = '';

  readonly startForm = this.fb.group({
    entityType: ['COMPANY' as KybEntityType, Validators.required],
    tierCode: [''],
    registeredName: ['', [Validators.required, Validators.minLength(2)]],
    tradingName: [''],
    registrationNumber: [''],
    taxNumber: [''],
    address: [''],
    contactEmail: ['', Validators.email],
    contactPhone: [''],
  });

  constructor(
    private readonly api: PortalApiService,
    private readonly fb: FormBuilder,
  ) {}

  ngOnChanges(): void {
    if (this.merchantId) this.load();
  }

  get canStart(): boolean {
    return this.kyb?.kybStatus === 'NOT_STARTED' || this.kyb?.kybStatus === 'REJECTED';
  }

  get blockingOutstanding(): KybCaseDocument[] {
    return (this.kyb?.vetxCase?.documents ?? []).filter((d) => d.level === 'MANDATORY_BLOCKING' && d.status !== 'VERIFIED');
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.api.getMerchantKyb(this.merchantId).subscribe({
      next: (kyb) => {
        this.kyb = kyb;
        this.loading = false;
      },
      error: (err) => {
        this.error = this.describe(err, 'Could not load KYB.');
        this.loading = false;
      },
    });
  }

  openStartForm(): void {
    this.startForm.reset({ entityType: 'COMPANY', registeredName: this.merchantName });
    this.showStartForm = true;
  }

  start(): void {
    if (this.startForm.invalid) {
      this.startForm.markAllAsTouched();
      return;
    }
    const raw = this.startForm.getRawValue();
    // Drop empty optional fields rather than sending "" to VetX.
    const dto = Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== '' && v !== null)) as unknown as StartKybRequest;
    this.saving = true;
    this.error = '';
    this.api.startMerchantKyb(this.merchantId, dto).subscribe({
      next: (kyb) => {
        this.kyb = kyb;
        this.saving = false;
        this.showStartForm = false;
        this.changed.emit();
      },
      error: (err) => {
        this.error = this.describe(err, 'Could not open the KYB case.');
        this.saving = false;
      },
    });
  }

  beginSubmit(documentType: string): void {
    this.submittingFor = documentType;
    this.fileRef = '';
    this.fileNotes = '';
  }

  submitDocument(documentType: string): void {
    if (!this.fileRef.trim()) return;
    this.saving = true;
    this.error = '';
    this.api
      .submitMerchantKybDocument(this.merchantId, documentType, { fileRef: this.fileRef.trim(), notes: this.fileNotes.trim() || undefined })
      .subscribe({
        next: () => {
          this.saving = false;
          this.submittingFor = null;
          this.load();
        },
        error: (err) => {
          this.error = this.describe(err, 'Could not submit the document.');
          this.saving = false;
        },
      });
  }

  sync(): void {
    this.saving = true;
    this.error = '';
    this.api.syncMerchantKyb(this.merchantId).subscribe({
      next: (kyb) => {
        this.kyb = kyb;
        this.saving = false;
        this.changed.emit();
      },
      error: (err) => {
        this.error = this.describe(err, 'Could not re-sync from VetX.');
        this.saving = false;
      },
    });
  }

  statusBadgeClass(status: MerchantKybStatus | undefined): string {
    return kybBadgeClass(status);
  }

  levelLabel(level: KybRequirementLevel): string {
    return {
      MANDATORY_BLOCKING: 'Mandatory (blocking)',
      MANDATORY_NON_BLOCKING: 'Mandatory (non-blocking)',
      OPTIONAL: 'Optional',
      NOT_REQUIRED: 'Not required',
    }[level];
  }

  docBadgeClass(status: KybCaseDocument['status']): string {
    return {
      VERIFIED: 'bg-success-subtle text-success',
      SUBMITTED: 'bg-warning-subtle text-warning',
      REJECTED: 'bg-danger-subtle text-danger',
      REQUIRED: 'bg-secondary-subtle text-secondary',
    }[status];
  }

  private describe(err: unknown, fallback: string): string {
    if (!(err instanceof HttpErrorResponse)) return fallback;
    const body = err.error ?? {};
    // VetX's own validation message is relayed under `vetx` by Transact.
    const vetx = body.vetx?.message;
    const msg = vetx ?? body.message;
    return Array.isArray(msg) ? msg.join(', ') : (msg ?? fallback);
  }
}

/** Shared by the merchant list and detail header. */
export function kybBadgeClass(status: MerchantKybStatus | undefined): string {
  switch (status) {
    case 'APPROVED':
      return 'bg-success-subtle text-success';
    case 'REJECTED':
      return 'bg-danger-subtle text-danger';
    case 'PENDING':
    case 'IN_REVIEW':
      return 'bg-warning-subtle text-warning';
    default:
      return 'bg-secondary-subtle text-secondary';
  }
}
