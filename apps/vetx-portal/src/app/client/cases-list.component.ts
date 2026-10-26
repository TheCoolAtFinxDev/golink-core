import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ClientPortalService } from '../core/services/client-portal.service';
import { KycCase, PagedResult } from '../core/models/vetx.models';

@Component({
  standalone: true,
  imports: [RouterLink, DatePipe],
  selector: 'app-client-cases-list',
  template: `
    <div class="page-header">
      <div>
        <h1>My Cases</h1>
        <p>KYC/KYB verification cases opened for your organization</p>
      </div>
    </div>

    <div class="card">
      <table>
        <thead>
          <tr><th>Case</th><th>Type</th><th>Status</th><th>Opened</th></tr>
        </thead>
        <tbody>
          @for (c of result()?.items ?? []; track c.id) {
            <tr>
              <td><a [routerLink]="['/client/kyc-cases', c.id]">{{ c.externalRef || c.id.slice(0, 10) }}</a></td>
              <td>{{ c.subjectType }}{{ c.kybEntityType ? ' · ' + c.kybEntityType : '' }}</td>
              <td><span class="badge badge-neutral">{{ c.status }}</span></td>
              <td class="muted">{{ c.createdAt | date: 'short' }}</td>
            </tr>
          } @empty {
            <tr><td colspan="4" class="muted">No cases yet.</td></tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class ClientCasesListComponent {
  private readonly portal = inject(ClientPortalService);
  result = signal<PagedResult<KycCase> | null>(null);

  constructor() {
    this.portal.listCases().then((r) => this.result.set(r));
  }
}
