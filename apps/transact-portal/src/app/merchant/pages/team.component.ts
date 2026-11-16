import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { apiErrorMessage } from '../merchant-api.service';
import { MerchantContextService } from '../merchant-context.service';
import { InviteResult, MerchantTeamService, TeamMember } from '../merchant-team.service';

@Component({
  standalone: true,
  imports: [DatePipe, FormsModule],
  selector: 'app-merchant-team',
  template: `
    <h4 class="mb-1">Team</h4>
    <p class="text-muted">People who can sign in to this merchant portal with their Golink Identity account.</p>

    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }

    @if (invited(); as inv) {
      <div class="alert alert-success">
        <div class="fw-semibold mb-1">Invite created for {{ inv.email }}</div>
        <div class="small mb-2">Send them this link (valid until {{ inv.expiresAt | date: 'medium' }}). After accepting, they sign in with the Golink Identity account that uses this email.</div>
        <div class="d-flex gap-2 align-items-center">
          <code class="user-select-all text-break small">{{ inv.inviteUrl }}</code>
          <button type="button" class="btn btn-sm btn-light" (click)="copy(inv.inviteUrl)">{{ copied() ? 'Copied' : 'Copy' }}</button>
          <button type="button" class="btn btn-sm btn-link ms-auto" (click)="invited.set(null)">Done</button>
        </div>
      </div>
    }

    @if (isAdmin()) {
      <form class="card border-0 shadow-sm mb-3" (ngSubmit)="invite()">
        <div class="card-body row g-2 align-items-end">
          <div class="col-md-4"><label class="form-label small text-muted mb-1">Name</label>
            <input class="form-control form-control-sm" name="name" [(ngModel)]="name" maxlength="80" /></div>
          <div class="col-md-4"><label class="form-label small text-muted mb-1">Email</label>
            <input type="email" class="form-control form-control-sm" name="email" [(ngModel)]="email" /></div>
          <div class="col-md-2"><label class="form-label small text-muted mb-1">Role</label>
            <select class="form-select form-select-sm" name="role" [(ngModel)]="role">
              <option value="VIEWER">Viewer</option><option value="ADMIN">Admin</option>
            </select></div>
          <div class="col-md-2"><button type="submit" class="btn btn-sm btn-primary w-100" [disabled]="busy() || name.trim().length < 2 || !email.includes('@')">Invite</button></div>
        </div>
      </form>
    }

    <div class="card border-0 shadow-sm">
      <div class="table-responsive">
        <table class="table align-middle mb-0">
          <thead class="table-light"><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr></thead>
          <tbody>
            @for (m of members(); track m.id) {
              <tr [class.text-muted]="m.status === 'DISABLED'">
                <td>{{ m.name }} @if (m.id === me()) { <span class="badge bg-light text-muted">You</span> }</td>
                <td class="small">{{ m.email }}</td>
                <td>
                  @if (isAdmin() && m.id !== me() && m.status !== 'DISABLED') {
                    <select class="form-select form-select-sm" style="width: auto" [ngModel]="m.role" (ngModelChange)="changeRole(m, $event)" [disabled]="busy()">
                      <option value="VIEWER">Viewer</option><option value="ADMIN">Admin</option>
                    </select>
                  } @else {
                    {{ m.role === 'ADMIN' ? 'Admin' : 'Viewer' }}
                  }
                </td>
                <td>
                  <span class="badge" [class]="'badge ' + statusBadge(m.status)">{{ m.status }}</span>
                  @if (m.status === 'PENDING' && m.inviteExpiresAt) {
                    <div class="small text-muted">invite expires {{ m.inviteExpiresAt | date: 'mediumDate' }}</div>
                  }
                </td>
                <td class="text-end">
                  @if (isAdmin() && m.id !== me()) {
                    @if (m.status === 'ACTIVE') {
                      <button type="button" class="btn btn-sm btn-soft-danger" [disabled]="busy()" (click)="setStatus(m, 'DISABLED')">Disable</button>
                    } @else if (m.status === 'DISABLED') {
                      <button type="button" class="btn btn-sm btn-soft-success" [disabled]="busy()" (click)="setStatus(m, 'ACTIVE')">Re-enable</button>
                    } @else {
                      <button type="button" class="btn btn-sm btn-light" [disabled]="busy()" (click)="resend(m)">New invite link</button>
                    }
                  }
                </td>
              </tr>
            } @empty {
              <tr><td colspan="5" class="text-center text-muted py-4">No team members.</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class MerchantTeamComponent implements OnInit {
  private readonly team = inject(MerchantTeamService);
  private readonly context = inject(MerchantContextService);

  readonly members = signal<TeamMember[]>([]);
  readonly invited = signal<InviteResult | null>(null);
  readonly busy = signal(false);
  readonly copied = signal(false);
  readonly error = signal<string | null>(null);

  name = '';
  email = '';
  role: 'ADMIN' | 'VIEWER' = 'VIEWER';

  isAdmin(): boolean {
    return this.context.isAdmin();
  }

  me(): string | undefined {
    return this.context.me()?.id;
  }

  ngOnInit(): void {
    this.load();
  }

  invite(): void {
    this.sendInvite(this.email.trim(), this.name.trim(), this.role, () => {
      this.name = '';
      this.email = '';
      this.role = 'VIEWER';
    });
  }

  /** A pending member gets a fresh link (the old one stops working). */
  resend(m: TeamMember): void {
    this.sendInvite(m.email, m.name, m.role, () => undefined);
  }

  changeRole(m: TeamMember, role: 'ADMIN' | 'VIEWER'): void {
    if (role === m.role) return;
    this.apply(m, { role });
  }

  setStatus(m: TeamMember, status: 'ACTIVE' | 'DISABLED'): void {
    if (status === 'DISABLED' && !confirm(`Disable ${m.name}? They are signed out immediately.`)) return;
    this.apply(m, { status });
  }

  copy(value: string): void {
    navigator.clipboard?.writeText(value).then(() => this.copied.set(true));
  }

  statusBadge(status: TeamMember['status']): string {
    return status === 'ACTIVE' ? 'bg-success-subtle text-success' : status === 'PENDING' ? 'bg-warning-subtle text-warning' : 'bg-secondary-subtle text-secondary';
  }

  private sendInvite(email: string, name: string, role: 'ADMIN' | 'VIEWER', done: () => void): void {
    this.busy.set(true);
    this.error.set(null);
    this.copied.set(false);
    this.team.invite(email, name, role).subscribe({
      next: (inv) => {
        this.invited.set(inv);
        this.busy.set(false);
        done();
        this.load();
      },
      error: (err) => {
        this.error.set(apiErrorMessage(err, 'Could not create the invite.'));
        this.busy.set(false);
      },
    });
  }

  private apply(m: TeamMember, change: { role?: 'ADMIN' | 'VIEWER'; status?: 'ACTIVE' | 'DISABLED' }): void {
    this.busy.set(true);
    this.error.set(null);
    this.team.update(m.id, change).subscribe({
      next: () => {
        this.busy.set(false);
        this.load();
      },
      error: (err) => {
        this.error.set(apiErrorMessage(err, 'Could not update the team member.'));
        this.busy.set(false);
        this.load(); // revert the select to the stored role
      },
    });
  }

  private load(): void {
    this.team.list().subscribe({ next: (m) => this.members.set(m), error: (err) => this.error.set(apiErrorMessage(err, 'Could not load the team.')) });
  }
}
