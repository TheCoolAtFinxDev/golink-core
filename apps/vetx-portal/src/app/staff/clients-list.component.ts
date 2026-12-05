import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AdminService } from '../core/services/admin.service';
import { VetxClientSummary, VetxClientType } from '../core/models/vetx.models';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe],
  selector: 'app-clients-list',
  template: `
    <div class="page-header">
      <div>
        <h1>Clients</h1>
        <p>Internal systems and external customers with VetX access</p>
      </div>
      <button class="btn btn-primary" (click)="showCreate.set(!showCreate())">+ New client</button>
    </div>

    @if (showCreate()) {
      <div class="card" style="margin-bottom: 1.5rem;">
        <div class="field">
          <label for="new-client-name">Name</label>
          <input id="new-client-name" [(ngModel)]="newName" placeholder="e.g. Acme Bank Ltd" />
        </div>
        <div class="field">
          <label for="new-client-type">Type</label>
          <select id="new-client-type" [(ngModel)]="newType">
            <option value="EXTERNAL">External customer</option>
            <option value="INTERNAL">Internal (Golink system)</option>
          </select>
        </div>
        <button class="btn btn-primary" [disabled]="!newName || creating()" (click)="create()">
          {{ creating() ? 'Creating…' : 'Create' }}
        </button>
      </div>
    }

    @if (createdKey()) {
      <div class="card" style="border-color: var(--accent); margin-bottom: 1.5rem;">
        <strong>API key (shown once) — copy it now:</strong>
        <p style="font-family: monospace; word-break: break-all; margin: 0.5rem 0 0;">{{ createdKey() }}</p>
      </div>
    }

    <div class="card">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Status</th>
            <th>Last used</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          @for (c of clients(); track c.id) {
            <tr>
              <td><a [routerLink]="['/admin/clients', c.id]">{{ c.name }}</a></td>
              <td><span class="badge badge-neutral">{{ c.type }}</span></td>
              <td>
                @if (c.isActive) {
                  <span class="badge badge-good">Active</span>
                } @else {
                  <span class="badge badge-danger">Inactive</span>
                }
              </td>
              <td class="muted">{{ c.lastUsedAt ? (c.lastUsedAt | date: 'short') : 'Never' }}</td>
              <td><a [routerLink]="['/admin/clients', c.id]" class="btn btn-sm">Manage</a></td>
            </tr>
          } @empty {
            <tr><td colspan="5" class="muted">No clients yet.</td></tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class ClientsListComponent {
  private readonly admin = inject(AdminService);

  clients = signal<VetxClientSummary[]>([]);
  showCreate = signal(false);
  creating = signal(false);
  createdKey = signal<string | null>(null);

  newName = '';
  newType: VetxClientType = 'EXTERNAL';

  constructor() {
    this.load();
  }

  async load(): Promise<void> {
    this.clients.set(await this.admin.listClients());
  }

  async create(): Promise<void> {
    this.creating.set(true);
    try {
      const { apiKey } = await this.admin.createClient(this.newName, this.newType);
      this.createdKey.set(apiKey);
      this.newName = '';
      this.showCreate.set(false);
      await this.load();
    } finally {
      this.creating.set(false);
    }
  }
}
