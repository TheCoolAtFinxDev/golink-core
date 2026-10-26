import { Component, inject, signal } from '@angular/core';
import { ClientPortalService } from '../core/services/client-portal.service';
import { DocumentRequirement } from '../core/models/vetx.models';

@Component({
  standalone: true,
  selector: 'app-requirements-list',
  template: `
    <div class="page-header">
      <div>
        <h1>Document Checklist</h1>
        <p>Configured document requirements, by business entity type</p>
      </div>
    </div>

    <div class="card">
      <table>
        <thead>
          <tr><th>Entity type</th><th>Document</th><th>Label</th><th>Mandatory</th></tr>
        </thead>
        <tbody>
          @for (r of requirements(); track r.id) {
            <tr>
              <td>{{ r.entityType }}</td>
              <td>{{ r.documentType }}</td>
              <td>{{ r.label }}</td>
              <td>{{ r.isMandatory ? 'Yes' : 'No' }}</td>
            </tr>
          } @empty {
            <tr><td colspan="4" class="muted">No checklist configured yet.</td></tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class RequirementsListComponent {
  private readonly portal = inject(ClientPortalService);
  requirements = signal<DocumentRequirement[]>([]);

  constructor() {
    this.portal.listRequirements().then((r) => this.requirements.set(r));
  }
}
