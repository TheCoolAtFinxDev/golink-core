import { Component, computed, input, output, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { CaseDecision, KycCase, KycDocumentType } from '../core/models/vetx.models';

const OPEN_STATUSES = ['DRAFT', 'PENDING', 'IN_REVIEW'];

// Shared by the staff and client case-detail screens. The API is the source
// of truth for gating; the blocking/outstanding summary here is just so the
// reviewer sees why Approve is disabled before trying it.
@Component({
  standalone: true,
  imports: [DatePipe, FormsModule],
  selector: 'app-decision-panel',
  template: `
    <div class="card">
      <h3>Decision</h3>
      <p>
        <span [class]="statusBadge()">{{ kycCase().status }}</span>
        @if (kycCase().tier; as t) {
          <span class="muted"> · {{ t.name }} ({{ t.code }})</span>
        } @else {
          <span class="muted"> · No tier (default requirement levels)</span>
        }
      </p>

      @if (isOpen()) {
        @if (blocking().length) {
          <p class="error-text">
            Approval blocked until verified: {{ names(blocking()) }}
          </p>
        }
        @if (nonBlocking().length) {
          <p class="muted">Approving now will record as outstanding: {{ names(nonBlocking()) }}</p>
        }

        @if (canDecide()) {
          <div class="field">
            <label for="decision-select">Decision</label>
            <select id="decision-select" [(ngModel)]="decision">
              <option value="APPROVE" [disabled]="blocking().length > 0">Approve</option>
              <option value="REJECT">Reject</option>
              <option value="MANUAL_REVIEW">Send to manual review</option>
            </select>
          </div>
          <div class="field">
            <label for="decision-reason">Reason {{ decision === 'REJECT' ? '(required)' : '(optional)' }}</label>
            <textarea id="decision-reason" [(ngModel)]="reason" rows="2"></textarea>
          </div>
          <div class="field">
            <label for="decision-risk-score">Risk score (0–100, optional)</label>
            <input id="decision-risk-score" type="number" min="0" max="100" [(ngModel)]="riskScore" />
          </div>
          @if (error()) {
            <p class="error-text">{{ error() }}</p>
          }
          <button
            class="btn"
            [class.btn-primary]="decision !== 'REJECT'"
            [class.btn-danger]="decision === 'REJECT'"
            [disabled]="saving() || (decision === 'REJECT' && !reason.trim()) || (decision === 'APPROVE' && blocking().length > 0)"
            (click)="submit()"
          >
            {{ saving() ? 'Saving…' : 'Record decision' }}
          </button>
        } @else {
          <p class="muted">Only client admins can record decisions.</p>
        }
      } @else {
        <p class="muted">This case is final. Re-verification (e.g. a tier upgrade) is done by opening a new case.</p>
      }

      @if (kycCase().decisions?.length) {
        <h3 style="margin-top: 1.25rem;">History</h3>
        <table>
          <thead>
            <tr><th>When</th><th>Decision</th><th>By</th><th>Reason</th><th>Outstanding</th></tr>
          </thead>
          <tbody>
            @for (d of kycCase().decisions ?? []; track d.id) {
              <tr>
                <td class="muted">{{ d.createdAt | date: 'short' }}</td>
                <td>{{ d.decision }}</td>
                <td>{{ d.actorType }}</td>
                <td>{{ d.reason || '—' }}</td>
                <td class="muted">{{ d.outstanding?.length ? names(d.outstanding!) : '—' }}</td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>
  `,
})
export class DecisionPanelComponent {
  readonly kycCase = input.required<KycCase>();
  readonly canDecide = input(true);
  readonly submitDecision = input.required<(decision: CaseDecision, reason?: string, riskScore?: number) => Promise<unknown>>();
  readonly decided = output<void>();

  decision: CaseDecision = 'MANUAL_REVIEW';
  reason = '';
  riskScore: number | null = null;
  saving = signal(false);
  error = signal<string | null>(null);

  readonly isOpen = computed(() => OPEN_STATUSES.includes(this.kycCase().status));
  private readonly unverified = computed(() => (this.kycCase().documents ?? []).filter((d) => d.status !== 'VERIFIED'));
  readonly blocking = computed(() => this.unverified().filter((d) => d.level === 'MANDATORY_BLOCKING'));
  readonly nonBlocking = computed(() => this.unverified().filter((d) => d.level === 'MANDATORY_NON_BLOCKING'));

  names(docs: { documentType: KycDocumentType; label: string | null }[]): string {
    return docs.map((d) => d.label || d.documentType).join(', ');
  }

  statusBadge(): string {
    switch (this.kycCase().status) {
      case 'APPROVED':
        return 'badge badge-good';
      case 'REJECTED':
      case 'EXPIRED':
        return 'badge badge-danger';
      case 'IN_REVIEW':
        return 'badge badge-warn';
      default:
        return 'badge badge-neutral';
    }
  }

  async submit(): Promise<void> {
    this.saving.set(true);
    this.error.set(null);
    try {
      await this.submitDecision()(this.decision, this.reason.trim() || undefined, this.riskScore ?? undefined);
      this.reason = '';
      this.riskScore = null;
      this.decided.emit();
    } catch (err) {
      const body = err instanceof HttpErrorResponse ? err.error : null;
      const message = Array.isArray(body?.message) ? body.message.join(', ') : body?.message;
      this.error.set(message ?? 'Could not record the decision');
    } finally {
      this.saving.set(false);
    }
  }
}
