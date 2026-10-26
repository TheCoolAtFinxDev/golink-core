import { Component, inject, signal } from '@angular/core';
import { ClientPortalService } from '../core/services/client-portal.service';
import { DocumentRequirement, REQUIREMENT_LEVEL_LABELS, RequirementLevel, VerificationTier } from '../core/models/vetx.models';

@Component({
  standalone: true,
  selector: 'app-requirements-list',
  template: `
    <div class="page-header">
      <div>
        <h1>Document Checklist</h1>
        <p>Configured document requirements by business entity type, with the level that applies in each verification tier</p>
      </div>
    </div>

    <div class="card">
      <table>
        <thead>
          <tr>
            <th>Entity type</th>
            <th>Document</th>
            <th>Default level</th>
            @for (t of tiers(); track t.id) {
              <th>{{ t.name }} <span class="muted">({{ t.code }})</span></th>
            }
          </tr>
        </thead>
        <tbody>
          @for (r of requirements(); track r.id) {
            <tr>
              <td>{{ r.entityType }}</td>
              <td>{{ r.label }}</td>
              <td>{{ levelLabels[r.level] }}</td>
              @for (t of tiers(); track t.id) {
                <td [class.muted]="!override(r, t.id)">{{ levelLabels[override(r, t.id) ?? r.level] }}</td>
              }
            </tr>
          } @empty {
            <tr><td [attr.colspan]="3 + tiers().length" class="muted">No checklist configured yet.</td></tr>
          }
        </tbody>
      </table>
      @if (tiers().length) {
        <p class="muted">Greyed-out tier cells inherit the default level.</p>
      }
    </div>
  `,
})
export class RequirementsListComponent {
  private readonly portal = inject(ClientPortalService);
  requirements = signal<DocumentRequirement[]>([]);
  tiers = signal<VerificationTier[]>([]);
  readonly levelLabels = REQUIREMENT_LEVEL_LABELS;

  constructor() {
    this.portal.listRequirements().then((r) => this.requirements.set(r));
    this.portal.listTiers().then((t) => this.tiers.set(t));
  }

  override(r: DocumentRequirement, tierId: string): RequirementLevel | undefined {
    return r.tierLevels.find((l) => l.tierId === tierId)?.level;
  }
}
