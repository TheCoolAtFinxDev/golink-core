import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { MerchantKyb, PortalApiService } from '../shared/portal-api.service';
import { PortalMerchantKybComponent, kybBadgeClass } from './portal-merchant-kyb.component';

const kyb = (over: Partial<MerchantKyb> = {}): MerchantKyb => ({
  id: 'm1',
  name: 'Acme',
  kybStatus: 'PENDING',
  vetxCaseId: 'case1',
  kybReason: null,
  kybDecidedAt: null,
  vetxCase: {
    id: 'case1',
    status: 'PENDING',
    kybEntityType: 'COMPANY',
    createdAt: '2026-11-16T00:00:00Z',
    documents: [
      { id: 'd1', documentType: 'COMPANY_EXTRACT', label: 'Extract', level: 'MANDATORY_BLOCKING', status: 'SUBMITTED', fileRef: 'x', notes: null, submittedAt: null, reviewedAt: null },
      { id: 'd2', documentType: 'TAX_CLEARANCE', label: 'Tax', level: 'MANDATORY_NON_BLOCKING', status: 'REQUIRED', fileRef: null, notes: null, submittedAt: null, reviewedAt: null },
      { id: 'd3', documentType: 'ID_OR_PASSPORT', label: 'ID', level: 'MANDATORY_BLOCKING', status: 'VERIFIED', fileRef: 'y', notes: null, submittedAt: null, reviewedAt: null },
    ],
    decisions: [],
  },
  ...over,
});

describe('PortalMerchantKybComponent', () => {
  let fixture: ComponentFixture<PortalMerchantKybComponent>;
  let component: PortalMerchantKybComponent;
  const api = {
    getMerchantKyb: vi.fn(),
    startMerchantKyb: vi.fn(),
    submitMerchantKybDocument: vi.fn(),
    syncMerchantKyb: vi.fn(),
  };

  beforeEach(async () => {
    Object.values(api).forEach((fn) => fn.mockReset());
    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, FormsModule],
      declarations: [PortalMerchantKybComponent],
      providers: [{ provide: PortalApiService, useValue: api }],
    }).compileComponents();
    fixture = TestBed.createComponent(PortalMerchantKybComponent);
    component = fixture.componentInstance;
  });

  it('loads KYB and lists only unverified blocking documents as outstanding', () => {
    api.getMerchantKyb.mockReturnValue(of(kyb()));
    component.merchantId = 'm1';
    component.ngOnChanges();
    expect(component.blockingOutstanding.map((d) => d.documentType)).toEqual(['COMPANY_EXTRACT']);
    expect(component.canStart).toBe(false);
  });

  it('offers a new case only when not started or rejected', () => {
    component.kyb = kyb({ kybStatus: 'REJECTED' });
    expect(component.canStart).toBe(true);
    component.kyb = kyb({ kybStatus: 'APPROVED' });
    expect(component.canStart).toBe(false);
  });

  it("drops empty optional fields and surfaces VetX's own error message", () => {
    api.getMerchantKyb.mockReturnValue(of(kyb({ kybStatus: 'NOT_STARTED', vetxCaseId: null, vetxCase: null })));
    api.startMerchantKyb.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 502, error: { message: 'VetX rejected the request', vetx: { message: 'Verification tier TIER_9 not found' } } })),
    );
    component.merchantId = 'm1';
    component.ngOnChanges();
    component.openStartForm();
    component.startForm.patchValue({ registeredName: 'Acme (Pty) Ltd', tierCode: 'TIER_9' });
    component.start();
    expect(api.startMerchantKyb).toHaveBeenCalledWith('m1', { entityType: 'COMPANY', tierCode: 'TIER_9', registeredName: 'Acme (Pty) Ltd' });
    expect(component.error).toBe('Verification tier TIER_9 not found');
  });

  it('colours KYB states consistently', () => {
    expect(kybBadgeClass('APPROVED')).toContain('success');
    expect(kybBadgeClass('IN_REVIEW')).toContain('warning');
    expect(kybBadgeClass(undefined)).toContain('secondary');
  });
});
