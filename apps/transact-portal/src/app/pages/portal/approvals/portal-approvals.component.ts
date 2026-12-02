import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { ApprovalRequest, PortalApiService } from '../shared/portal-api.service';
import { AccessControlService } from 'src/app/core/services/access-control.service';
import { apiError, approvalLabel } from '../shared/four-eyes';

type StatusFilter = '' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED' | 'UNACKNOWLEDGED_BREAK_GLASS';

@Component({
  selector: 'app-portal-approvals',
  templateUrl: './portal-approvals.component.html',
  styleUrls: ['./portal-approvals.component.scss'],
  standalone: false,
})
export class PortalApprovalsComponent implements OnInit {
  loading = true;
  error = '';
  successMessage = '';
  requests: ApprovalRequest[] = [];
  statusFilter: StatusFilter = 'PENDING';
  expanded = new Set<string>();

  readonly me: string;
  readonly isPlatformAdmin: boolean;
  readonly label = approvalLabel;

  constructor(
    private readonly api: PortalApiService,
    access: AccessControlService,
  ) {
    const user = access.getCurrentUser() as { id?: string; isSuperAdmin?: boolean } | null;
    this.me = user?.id ?? '';
    this.isPlatformAdmin = user?.isSuperAdmin === true;
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.api.getApprovals(this.statusFilter || undefined).subscribe({
      next: (items) => {
        this.requests = items;
        this.loading = false;
      },
      error: (err) => {
        this.error = apiError(err, 'Failed to load approvals.');
        this.loading = false;
      },
    });
  }

  mine(req: ApprovalRequest): boolean {
    return req.requester?.id === this.me;
  }

  canReview(req: ApprovalRequest): boolean {
    return req.status === 'PENDING' && this.isPlatformAdmin && !this.mine(req) && !this.expired(req);
  }

  needsAcknowledgement(req: ApprovalRequest): boolean {
    return !!req.breakGlass && !req.acknowledgedAt;
  }

  expired(req: ApprovalRequest): boolean {
    return req.status === 'PENDING' && !!req.expiresAt && new Date(req.expiresAt).getTime() < Date.now();
  }

  toggle(req: ApprovalRequest): void {
    this.expanded.has(req.id) ? this.expanded.delete(req.id) : this.expanded.add(req.id);
  }

  /** Short, readable summary of what will happen — the full payload is under "Details". */
  summary(req: ApprovalRequest): string[] {
    const p = (req.payload ?? {}) as Record<string, unknown>;
    const dto = (p['dto'] ?? {}) as Record<string, unknown>;
    const lines: string[] = [];
    const add = (k: string, v: unknown) => { if (v !== undefined && v !== null && v !== '') lines.push(`${k}: ${v}`); };
    add('Merchant', p['merchantId']);
    add('Payment', p['paymentId']);
    add('File', p['fileName']);
    add('Amount', p['totalAmount']);
    add('Action date', p['actionDate']);
    if (p['upload'] === false) lines.push('Generate only — no upload');
    if (p['allowDuplicates'] === true) lines.push('⚠ Releases items flagged as duplicates');
    add('Rail', dto['rail']);
    add('Email', dto['email']);
    add('Name', dto['name']);
    add('Role', dto['role']);
    if ('passwordHash' in dto) lines.push('Sets a new password');
    add('Permission', p['permissionId']);
    if (p['requires4Eyes'] !== undefined) lines.push(`Second approver required: ${p['requires4Eyes'] ? 'yes' : 'no'}`);
    const preview = p['preview'] as { total?: number; totalAmountMinor?: number } | undefined;
    if (preview) lines.push(`Payouts pending: ${preview.total ?? 0} (${((preview.totalAmountMinor ?? 0) / 100).toFixed(2)})`);
    add('Reason', p['reason']);
    return lines;
  }

  json(value: unknown): string {
    return JSON.stringify(value, null, 2);
  }

  async approve(req: ApprovalRequest): Promise<void> {
    const result = await Swal.fire({
      title: `Approve: ${this.label(req.action)}?`,
      html: `It runs immediately when you approve.<br><span class="text-muted small">Requested by ${this.escape(req.requester?.name ?? "")}</span>`,
      input: 'textarea',
      inputLabel: 'Notes (optional)',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#0ab39c',
      confirmButtonText: 'Approve and run',
    });
    if (!result.isConfirmed) return;
    this.api.approveRequest(req.id, result.value || undefined).subscribe({
      next: (done) => this.afterRun(done, 'Approved'),
      error: (err) => { this.error = apiError(err, 'Failed to approve.'); },
    });
  }

  async reject(req: ApprovalRequest): Promise<void> {
    const result = await Swal.fire({
      title: `Reject: ${this.label(req.action)}?`,
      input: 'textarea',
      inputLabel: 'Reason',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#f06548',
      confirmButtonText: 'Reject',
    });
    if (!result.isConfirmed) return;
    this.api.rejectRequest(req.id, result.value || undefined).subscribe({
      next: () => { this.successMessage = 'Request rejected.'; this.load(); },
      error: (err) => { this.error = apiError(err, 'Failed to reject.'); },
    });
  }

  async cancel(req: ApprovalRequest): Promise<void> {
    const result = await Swal.fire({ title: 'Withdraw this request?', icon: 'question', showCancelButton: true, confirmButtonText: 'Withdraw' });
    if (!result.isConfirmed) return;
    this.api.cancelRequest(req.id).subscribe({
      next: () => { this.successMessage = 'Request withdrawn.'; this.load(); },
      error: (err) => { this.error = apiError(err, 'Failed to withdraw.'); },
    });
  }

  async breakGlass(req: ApprovalRequest): Promise<void> {
    const result = await Swal.fire({
      title: 'Break glass?',
      html:
        `<p>You are about to run <b>${this.label(req.action)}</b> <u>without a second approver</u>.</p>` +
        '<p class="small text-muted mb-0">Use this only in an emergency. Your reason is recorded, the action is flagged on the ' +
        'Approvals page and the operations summary, and another administrator must review it afterwards.</p>',
      input: 'textarea',
      inputLabel: 'Why can this not wait for a second approver?',
      inputValidator: (v) => (!v || v.trim().length < 10 ? 'Give a reason of at least 10 characters' : null),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#f06548',
      confirmButtonText: 'Run it now',
    });
    if (!result.isConfirmed) return;
    this.api.breakGlassRequest(req.id, result.value.trim()).subscribe({
      next: (done) => this.afterRun(done, 'Executed under break-glass'),
      error: (err) => { this.error = apiError(err, 'Break-glass failed.'); },
    });
  }

  async acknowledge(req: ApprovalRequest): Promise<void> {
    const result = await Swal.fire({
      title: 'Acknowledge break-glass action',
      html: `<b>${this.label(req.action)}</b> by ${this.escape(req.requester?.name ?? "")}<br><span class="small">Reason: ${this.escape(req.breakGlassReason ?? '')}</span>`,
      input: 'textarea',
      inputLabel: 'Review notes',
      showCancelButton: true,
      confirmButtonText: 'Acknowledge',
    });
    if (!result.isConfirmed) return;
    this.api.acknowledgeRequest(req.id, result.value || undefined).subscribe({
      next: () => { this.successMessage = 'Break-glass action acknowledged.'; this.load(); },
      error: (err) => { this.error = apiError(err, 'Failed to acknowledge.'); },
    });
  }

  statusBadge(req: ApprovalRequest): string {
    if (this.expired(req)) return 'badge bg-secondary-subtle text-secondary';
    switch (req.status) {
      case 'PENDING': return 'badge bg-warning-subtle text-warning';
      case 'APPROVED': return req.executionError ? 'badge bg-danger-subtle text-danger' : 'badge bg-success-subtle text-success';
      case 'REJECTED': return 'badge bg-danger-subtle text-danger';
      default: return 'badge bg-secondary-subtle text-secondary';
    }
  }

  statusText(req: ApprovalRequest): string {
    if (this.expired(req)) return 'EXPIRED';
    if (req.status === 'APPROVED' && req.executionError) return 'APPROVED · FAILED';
    return req.status;
  }

  get pendingCount(): number {
    return this.requests.filter((r) => r.status === 'PENDING' && !this.expired(r)).length;
  }

  get breakGlassCount(): number {
    return this.requests.filter((r) => this.needsAcknowledgement(r)).length;
  }

  private afterRun(done: ApprovalRequest, verb: string): void {
    this.successMessage = '';
    this.error = '';
    if (done.executionError) this.error = `${verb}, but the action failed: ${done.executionError}`;
    else this.successMessage = `${verb} — ${this.label(done.action)} has run.`;
    this.load();
  }

  private escape(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}
