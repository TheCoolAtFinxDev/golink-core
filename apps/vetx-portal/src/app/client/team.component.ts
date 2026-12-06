import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClientAuthService } from '../core/auth/client-auth.service';
import { InviteResult, VetxUserRole } from '../core/models/vetx.models';

@Component({
  standalone: true,
  imports: [FormsModule],
  selector: 'app-team',
  template: `
    <div class="page-header">
      <div>
        <h1>Team</h1>
        <p>Invite teammates to your VetX dashboard</p>
      </div>
    </div>

    <div class="card">
      <div class="field">
        <label for="team-invite-email">Email</label>
        <input id="team-invite-email" [(ngModel)]="email" type="email" placeholder="teammate@yourcompany.com" />
      </div>
      <div class="field">
        <label for="team-invite-name">Name</label>
        <input id="team-invite-name" [(ngModel)]="name" placeholder="Full name" />
      </div>
      <div class="field">
        <label for="team-invite-role">Role</label>
        <select id="team-invite-role" [(ngModel)]="role">
          <option value="VIEWER">Viewer</option>
          <option value="ADMIN">Admin</option>
        </select>
      </div>
      @if (error()) {
        <p class="error-text">{{ error() }}</p>
      }
      <button class="btn btn-primary" [disabled]="!email || !name || inviting()" (click)="invite()">
        {{ inviting() ? 'Sending…' : 'Send invite' }}
      </button>

      @if (result(); as r) {
        <div class="card" style="margin-top: 1rem;">
          <strong>Invite link (no mailer wired up — deliver manually):</strong>
          <p style="word-break: break-all; margin: 0.5rem 0 0;">{{ r.inviteUrl }}</p>
        </div>
      }
    </div>
  `,
})
export class TeamComponent {
  private readonly auth = inject(ClientAuthService);

  email = '';
  name = '';
  role: VetxUserRole = 'VIEWER';
  inviting = signal(false);
  error = signal<string | null>(null);
  result = signal<InviteResult | null>(null);

  async invite(): Promise<void> {
    this.error.set(null);
    this.inviting.set(true);
    try {
      const r = await this.auth.inviteTeammate(this.email, this.name, this.role);
      this.result.set(r);
      this.email = '';
      this.name = '';
    } catch {
      this.error.set('Could not send invite — you may not have permission, or this email already has an account.');
    } finally {
      this.inviting.set(false);
    }
  }
}
