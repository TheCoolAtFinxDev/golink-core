import { Component, inject, signal } from '@angular/core';
import { DatePipe, JsonPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ClientPortalService } from '../core/services/client-portal.service';
import { DocumentStatus, KycCase } from '../core/models/vetx.models';

@Component({
  standalone: true,
  imports: [RouterLink, DatePipe, JsonPipe, FormsModule],
  selector: 'app-client-case-detail',
  template: `
    @if (kycCase(); as c) {
      <div class="page-header">
        <div>
          <h1>{{ c.externalRef || c.id }}</h1>
          <p>{{ c.subjectType }}{{ c.kybEntityType ? ' · ' + c.kybEntityType : '' }} · opened {{ c.createdAt | date: 'medium' }}</p>
        </div>
        <a routerLink="/client/kyc-cases" class="btn btn-sm">← All cases</a>
      </div>

      <div class="card">
        <h3>Subject</h3>
        <pre style="white-space: pre-wrap; font-size: 0.82rem; margin: 0;">{{ c.subject | json }}</pre>
      </div>

      <div class="card">
        <h3>Document checklist</h3>
        <table>
          <thead>
            <tr><th>Document</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            @for (d of c.documents ?? []; track d.id) {
              <tr>
                <td>{{ d.documentType }}</td>
                <td><span [class]="badgeClass(d.status)">{{ d.status }}</span></td>
                <td>
                  @if (d.status === 'REQUIRED' || d.status === 'REJECTED') {
                    @if (submittingFor() === d.documentType) {
                      <input [(ngModel)]="fileRef" placeholder="File URL / reference" style="width: 12rem;" />
                      <button class="btn btn-sm btn-primary" [disabled]="!fileRef" (click)="submit(d.documentType)">Submit</button>
                      <button class="btn btn-sm" (click)="submittingFor.set(null)">Cancel</button>
                    } @else {
                      <button class="btn btn-sm" (click)="submittingFor.set(d.documentType); fileRef = ''">Submit document</button>
                    }
                  }
                </td>
              </tr>
            } @empty {
              <tr><td colspan="3" class="muted">No checklist attached to this case.</td></tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
})
export class ClientCaseDetailComponent {
  private readonly portal = inject(ClientPortalService);
  private readonly route = inject(ActivatedRoute);

  kycCase = signal<KycCase | null>(null);
  submittingFor = signal<string | null>(null);
  fileRef = '';

  constructor() {
    this.load();
  }

  private async load(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.kycCase.set(await this.portal.getCase(id));
  }

  async submit(documentType: string): Promise<void> {
    if (!this.kycCase() || !this.fileRef) return;
    await this.portal.submitDocument(this.kycCase()!.id, documentType as never, this.fileRef);
    this.submittingFor.set(null);
    this.fileRef = '';
    await this.load();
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
