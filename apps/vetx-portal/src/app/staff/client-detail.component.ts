import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AdminService } from '../core/services/admin.service';
import { InviteResult, VetxClientSummary, VetxUserRole } from '../core/models/vetx.models';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe],
  selector: 'app-client-detail',
  template: `
    @if (client(); as c) {
      <div class="page-header">
        <div>
          <h1>{{ c.name }}</h1>
          <p><span class="badge badge-neutral">{{ c.type }}</span> · created {{ c.createdAt | date }}</p>
        </div>
        <a routerLink="/admin/clients" class="btn btn-sm">← All clients</a>
      </div>

      <div class="card">
        <h3>API key</h3>
        <p class="muted">Rotating immediately invalidates the previous key — no overlap period.</p>
        <button class="btn" [disabled]="rotating()" (click)="rotate()">
          {{ rotating() ? 'Rotating…' : 'Rotate key' }}
        </button>
        @if (newKey()) {
          <div class="card" style="border-color: var(--accent); margin-top: 1rem;">
            <strong>New key (shown once) — copy it now:</strong>
            <p style="font-family: monospace; word-break: break-all; margin: 0.5rem 0 0;">{{ newKey() }}</p>
          </div>
        }
      </div>

      <div class="card">
        <h3>Bootstrap first dashboard user</h3>
        <p class="muted">For a brand-new client — after this, that user can invite their own teammates.</p>
        <div class="field">
          <label for="bootstrap-email">Email</label>
          <input id="bootstrap-email" [(ngModel)]="inviteEmail" type="email" placeholder="owner@client.co.ls" />
        </div>
        <div class="field">
          <label for="bootstrap-name">Name</label>
          <input id="bootstrap-name" [(ngModel)]="inviteName" placeholder="Jane Doe" />
        </div>
        <div class="field">
          <label for="bootstrap-role">Role</label>
          <select id="bootstrap-role" [(ngModel)]="inviteRole">
            <option value="ADMIN">Admin</option>
            <option value="VIEWER">Viewer</option>
          </select>
        </div>
        <button class="btn btn-primary" [disabled]="!inviteEmail || !inviteName || inviting()" (click)="invite()">
          {{ inviting() ? 'Sending…' : 'Create invite' }}
        </button>
        @if (inviteResult(); as r) {
          <div class="card" style="margin-top: 1rem;">
            <strong>Invite link (no mailer wired up — deliver manually):</strong>
            <p style="word-break: break-all; margin: 0.5rem 0 0;">{{ r.inviteUrl }}</p>
            <p class="muted">Expires {{ r.expiresAt | date: 'medium' }}</p>
          </div>
        }
      </div>
    }
  `,
})
export class ClientDetailComponent {
  private readonly admin = inject(AdminService);
  private readonly route = inject(ActivatedRoute);

  client = signal<VetxClientSummary | null>(null);
  rotating = signal(false);
  newKey = signal<string | null>(null);

  inviteEmail = '';
  inviteName = '';
  inviteRole: VetxUserRole = 'ADMIN';
  inviting = signal(false);
  inviteResult = signal<InviteResult | null>(null);

  constructor() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.admin.getClient(id).then((c) => this.client.set(c));
  }

  async rotate(): Promise<void> {
    if (!this.client()) return;
    this.rotating.set(true);
    try {
      const { apiKey } = await this.admin.rotateKey(this.client()!.id);
      this.newKey.set(apiKey);
    } finally {
      this.rotating.set(false);
    }
  }

  async invite(): Promise<void> {
    if (!this.client()) return;
    this.inviting.set(true);
    try {
      const result = await this.admin.inviteFirstUser(this.client()!.id, this.inviteEmail, this.inviteName, this.inviteRole);
      this.inviteResult.set(result);
      this.inviteEmail = '';
      this.inviteName = '';
    } finally {
      this.inviting.set(false);
    }
  }
}
