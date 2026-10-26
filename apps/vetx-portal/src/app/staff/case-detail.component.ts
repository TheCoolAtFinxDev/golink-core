import { Component, inject, signal } from '@angular/core';
import { DatePipe, JsonPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AdminService } from '../core/services/admin.service';
import { CaseDecision, DocumentStatus, KycCase, REQUIREMENT_LEVEL_LABELS } from '../core/models/vetx.models';
import { DecisionPanelComponent } from '../shared/decision-panel.component';

@Component({
  standalone: true,
  imports: [RouterLink, DatePipe, JsonPipe, DecisionPanelComponent],
  selector: 'app-admin-case-detail',
  template: `
    @if (kycCase(); as c) {
      <div class="page-header">
        <div>
          <h1>{{ c.externalRef || c.id }}</h1>
          <p>{{ c.client?.name }} · {{ c.subjectType }}{{ c.kybEntityType ? ' · ' + c.kybEntityType : '' }} · opened {{ c.createdAt | date: 'medium' }}</p>
        </div>
        <a routerLink="/admin/kyc-cases" class="btn btn-sm">← All cases</a>
      </div>

      <div class="card">
        <h3>Subject</h3>
        <pre style="white-space: pre-wrap; font-size: 0.82rem; margin: 0;">{{ c.subject | json }}</pre>
      </div>

      <app-decision-panel [kycCase]="c" [submitDecision]="decide" (decided)="load()" />

      <div class="card">
        <h3>Document checklist</h3>
        <table>
          <thead>
            <tr><th>Document</th><th>Level</th><th>Status</th><th>Submitted</th><th></th></tr>
          </thead>
          <tbody>
            @for (d of c.documents ?? []; track d.id) {
              <tr>
                <td>{{ d.label || d.documentType }}</td>
                <td class="muted">{{ levelLabels[d.level] }}</td>
                <td><span [class]="badgeClass(d.status)">{{ d.status }}</span></td>
                <td class="muted">{{ d.submittedAt ? (d.submittedAt | date: 'short') : '—' }}</td>
                <td>
                  @if (d.status === 'SUBMITTED' && isOpen(c)) {
                    <button class="btn btn-sm" [disabled]="reviewing() === d.documentType" (click)="review(d.documentType, 'VERIFIED')">Verify</button>
                    <button class="btn btn-sm btn-danger" [disabled]="reviewing() === d.documentType" (click)="review(d.documentType, 'REJECTED')">Reject</button>
                  }
                </td>
              </tr>
            } @empty {
              <tr><td colspan="5" class="muted">No checklist attached to this case.</td></tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
})
export class AdminCaseDetailComponent {
  private readonly admin = inject(AdminService);
  private readonly route = inject(ActivatedRoute);

  kycCase = signal<KycCase | null>(null);
  reviewing = signal<string | null>(null);
  readonly levelLabels = REQUIREMENT_LEVEL_LABELS;
  readonly decide = (decision: CaseDecision, reason?: string, riskScore?: number) =>
    this.admin.decide(this.kycCase()!.id, decision, reason, riskScore);

  constructor() {
    this.load();
  }

  async load(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.kycCase.set(await this.admin.getCase(id));
  }

  async review(documentType: string, status: 'VERIFIED' | 'REJECTED'): Promise<void> {
    if (!this.kycCase()) return;
    this.reviewing.set(documentType);
    try {
      await this.admin.reviewDocument(this.kycCase()!.id, documentType as never, status);
      await this.load();
    } finally {
      this.reviewing.set(null);
    }
  }

  isOpen(c: KycCase): boolean {
    return ['DRAFT', 'PENDING', 'IN_REVIEW'].includes(c.status);
  }

  badgeClass(status: DocumentStatus): string {
    switch (status) {
      case 'VERIFIED':
        return 'badge badge-good';
      case 'REJECTED':
        return 'badge badge-danger';
      case 'SUBMITTED':
        return 'badge badge-warn';
      default:
        return 'badge badge-neutral';
    }
  }
}
