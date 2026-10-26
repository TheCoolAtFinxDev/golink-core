import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminService } from '../core/services/admin.service';
import { KycCase, PagedResult } from '../core/models/vetx.models';

@Component({
  standalone: true,
  imports: [RouterLink, DatePipe],
  selector: 'app-admin-cases-list',
  template: `
    <div class="page-header">
      <div>
        <h1>KYC Cases</h1>
        <p>Across every client — for support and oversight</p>
      </div>
    </div>

    <div class="card">
      <table>
        <thead>
          <tr>
            <th>Client</th>
            <th>Subject</th>
            <th>Type</th>
            <th>Status</th>
            <th>Opened</th>
          </tr>
        </thead>
        <tbody>
          @for (c of result()?.items ?? []; track c.id) {
            <tr>
              <td>{{ c.client?.name }}</td>
              <td><a [routerLink]="['/admin/kyc-cases', c.id]">{{ c.externalRef || c.id.slice(0, 10) }}</a></td>
              <td>{{ c.subjectType }}{{ c.kybEntityType ? ' · ' + c.kybEntityType : '' }}</td>
              <td><span class="badge badge-neutral">{{ c.status }}</span></td>
              <td class="muted">{{ c.createdAt | date: 'short' }}</td>
            </tr>
          } @empty {
            <tr><td colspan="5" class="muted">No cases yet.</td></tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class AdminCasesListComponent {
  private readonly admin = inject(AdminService);

  result = signal<PagedResult<KycCase> | null>(null);

  constructor() {
    this.admin.listCases().then((r) => this.result.set(r));
  }
}
