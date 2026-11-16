import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { apiErrorMessage } from '../merchant-api.service';
import { MerchantContextService } from '../merchant-context.service';
import {
  KEY_SOURCE_SYSTEMS,
  MerchantApiKey,
  MerchantDevelopersService,
  MerchantWebhook,
  WEBHOOK_EVENTS,
  WebhookDelivery,
} from '../merchant-developers.service';

@Component({
  standalone: true,
  imports: [DatePipe, FormsModule],
  selector: 'app-merchant-developers',
  template: `
    <h4 class="mb-1">Developers</h4>
    <p class="text-muted">API keys and webhooks for connecting your systems to Golink Transact.</p>

    <ul class="nav nav-tabs mb-3">
      <li class="nav-item"><button type="button" class="nav-link" [class.active]="tab === 'keys'" (click)="tab = 'keys'">API keys</button></li>
      <li class="nav-item"><button type="button" class="nav-link" [class.active]="tab === 'webhooks'" (click)="tab = 'webhooks'">Webhooks</button></li>
    </ul>

    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }
    @if (!isAdmin()) {
      <div class="alert alert-light border small">You have view access. A merchant admin can create or revoke keys and endpoints.</div>
    }

    @if (revealed(); as r) {
      <div class="alert alert-success">
        <div class="fw-semibold mb-1">{{ r.label }} — copy it now, it won't be shown again</div>
        <div class="d-flex gap-2 align-items-center">
          <code class="user-select-all text-break">{{ r.value }}</code>
          <button type="button" class="btn btn-sm btn-light" (click)="copy(r.value)">{{ copied() ? 'Copied' : 'Copy' }}</button>
          <button type="button" class="btn btn-sm btn-link ms-auto" (click)="revealed.set(null)">Done</button>
        </div>
      </div>
    }

    @if (tab === 'keys') {
      @if (isAdmin()) {
        <form class="card border-0 shadow-sm mb-3" (ngSubmit)="createKey()">
          <div class="card-body row g-2 align-items-end">
            <div class="col-md-5">
              <label class="form-label small text-muted mb-1">Name</label>
              <input class="form-control form-control-sm" name="keyName" [(ngModel)]="keyName" placeholder="e.g. Online store" maxlength="60" />
            </div>
            <div class="col-md-4">
              <label class="form-label small text-muted mb-1">Used by</label>
              <select class="form-select form-select-sm" name="keySource" [(ngModel)]="keySource">
                @for (s of sources; track s.id) { <option [value]="s.id">{{ s.label }}</option> }
              </select>
            </div>
            <div class="col-md-3"><button type="submit" class="btn btn-sm btn-primary w-100" [disabled]="busy() || keyName.trim().length < 2">Create key</button></div>
          </div>
        </form>
      }
      <div class="card border-0 shadow-sm">
        <div class="table-responsive">
          <table class="table align-middle mb-0">
            <thead class="table-light"><tr><th>Name</th><th>Key</th><th>Used by</th><th>Last used</th><th>Status</th><th></th></tr></thead>
            <tbody>
              @for (k of keys(); track k.id) {
                <tr [class.text-muted]="!k.isActive">
                  <td>{{ k.name }}</td>
                  <td><code>glk_…{{ k.keyPrefix }}…</code></td>
                  <td class="small">{{ k.sourceSystem }}</td>
                  <td class="small">{{ k.lastUsedAt ? (k.lastUsedAt | date: 'medium') : 'Never' }}</td>
                  <td><span class="badge" [class]="k.isActive ? 'badge bg-success-subtle text-success' : 'badge bg-secondary-subtle text-secondary'">{{ k.isActive ? 'Active' : 'Revoked' }}</span></td>
                  <td class="text-end">
                    @if (isAdmin() && k.isActive) {
                      <button type="button" class="btn btn-sm btn-soft-danger" [disabled]="busy()" (click)="revokeKey(k)">Revoke</button>
                    }
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="text-center text-muted py-4">No API keys yet.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }

    @if (tab === 'webhooks') {
      @if (isAdmin()) {
        <form class="card border-0 shadow-sm mb-3" (ngSubmit)="createWebhook()">
          <div class="card-body">
            <label class="form-label small text-muted mb-1">Endpoint URL (https, publicly reachable)</label>
            <input class="form-control form-control-sm mb-2" name="hookUrl" [(ngModel)]="hookUrl" placeholder="https://your-app.example/webhooks/golink" />
            <div class="d-flex flex-wrap gap-3 mb-2 small">
              <label class="form-check-label"><input class="form-check-input me-1" type="checkbox" [(ngModel)]="allEvents" name="allEvents" />All events</label>
              @if (!allEvents) {
                @for (e of events; track e) {
                  <label class="form-check-label"><input class="form-check-input me-1" type="checkbox" [checked]="selectedEvents.has(e)" (change)="toggleEvent(e)" />{{ e }}</label>
                }
              }
            </div>
            <button type="submit" class="btn btn-sm btn-primary" [disabled]="busy() || !hookUrl.startsWith('https://') || (!allEvents && !selectedEvents.size)">Add endpoint</button>
          </div>
        </form>
      }
      @for (w of webhooks(); track w.id) {
        <div class="card border-0 shadow-sm mb-3">
          <div class="card-body d-flex flex-wrap gap-2 align-items-center">
            <div class="me-auto">
              <code class="text-break">{{ w.url }}</code>
              <div class="small text-muted">{{ w.events.join(', ') }} · added {{ w.createdAt | date: 'mediumDate' }}</div>
            </div>
            <button type="button" class="btn btn-sm btn-light" (click)="toggleDeliveries(w)">{{ openId() === w.id ? 'Hide deliveries' : 'Deliveries' }}</button>
            @if (isAdmin()) {
              <button type="button" class="btn btn-sm btn-soft-danger" [disabled]="busy()" (click)="deleteWebhook(w)">Remove</button>
            }
          </div>
          @if (openId() === w.id) {
            <div class="table-responsive border-top">
              <table class="table table-sm align-middle mb-0 small">
                <thead class="table-light"><tr><th>Event</th><th>Status</th><th>Attempts</th><th>Last result</th><th>Created</th><th></th></tr></thead>
                <tbody>
                  @for (d of deliveries(); track d.id) {
                    <tr>
                      <td>{{ d.eventType }}</td>
                      <td><span class="badge" [class]="'badge ' + deliveryBadge(d.status)">{{ d.status }}</span></td>
                      <td>{{ d.attempts }}</td>
                      <td>{{ d.lastStatusCode ? 'HTTP ' + d.lastStatusCode : (d.lastError || '—') }}</td>
                      <td>{{ d.createdAt | date: 'short' }}</td>
                      <td class="text-end">
                        @if (isAdmin()) {
                          <button type="button" class="btn btn-sm btn-link p-0" [disabled]="busy()" (click)="redeliver(w, d)">Redeliver</button>
                        }
                      </td>
                    </tr>
                  } @empty {
                    <tr><td colspan="6" class="text-center text-muted py-3">No deliveries yet.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      } @empty {
        <div class="card border-0 shadow-sm"><div class="card-body text-center text-muted">No webhook endpoints yet.</div></div>
      }
      <p class="small text-muted mt-2">
        Each delivery carries <code>X-Golink-Signature-V2: t=…,v1=…</code> — an HMAC-SHA256 of <code>"&lt;t&gt;.&lt;body&gt;"</code> with your endpoint secret. Reject stale timestamps to block replays.
      </p>
    }
  `,
})
export class MerchantDevelopersComponent implements OnInit {
  private readonly dev = inject(MerchantDevelopersService);
  private readonly context = inject(MerchantContextService);

  readonly sources = KEY_SOURCE_SYSTEMS;
  readonly events = WEBHOOK_EVENTS;
  readonly keys = signal<MerchantApiKey[]>([]);
  readonly webhooks = signal<MerchantWebhook[]>([]);
  readonly deliveries = signal<WebhookDelivery[]>([]);
  readonly openId = signal<string | null>(null);
  readonly revealed = signal<{ label: string; value: string } | null>(null);
  readonly copied = signal(false);
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  tab: 'keys' | 'webhooks' = 'keys';
  keyName = '';
  keySource = 'MERCHANT_POS';
  hookUrl = '';
  allEvents = true;
  selectedEvents = new Set<string>();

  isAdmin(): boolean {
    return this.context.isAdmin();
  }

  ngOnInit(): void {
    this.loadKeys();
    this.loadWebhooks();
  }

  createKey(): void {
    this.run(this.dev.createKey(this.keyName.trim(), this.keySource), (res) => {
      this.revealed.set({ label: `API key “${res.client.name}”`, value: res.rawKey });
      this.keyName = '';
      this.loadKeys();
    });
  }

  revokeKey(k: MerchantApiKey): void {
    if (!confirm(`Revoke “${k.name}”? Systems using it stop working immediately.`)) return;
    this.run(this.dev.revokeKey(k.id), () => this.loadKeys());
  }

  createWebhook(): void {
    const events = this.allEvents ? ['*'] : [...this.selectedEvents];
    this.run(this.dev.createWebhook(this.hookUrl.trim(), events), (res) => {
      this.revealed.set({ label: 'Webhook signing secret', value: res.secret });
      this.hookUrl = '';
      this.loadWebhooks();
    });
  }

  deleteWebhook(w: MerchantWebhook): void {
    if (!confirm(`Remove ${w.url}? No further events are sent to it.`)) return;
    this.run(this.dev.deleteWebhook(w.id), () => this.loadWebhooks());
  }

  toggleEvent(e: string): void {
    if (this.selectedEvents.has(e)) this.selectedEvents.delete(e);
    else this.selectedEvents.add(e);
  }

  toggleDeliveries(w: MerchantWebhook): void {
    if (this.openId() === w.id) {
      this.openId.set(null);
      return;
    }
    this.openId.set(w.id);
    this.deliveries.set([]);
    this.dev.deliveries(w.id).subscribe({ next: (res) => this.deliveries.set(res.items), error: (err) => this.fail(err) });
  }

  redeliver(w: MerchantWebhook, d: WebhookDelivery): void {
    this.run(this.dev.redeliver(w.id, d.id), () => {
      this.openId.set(null);
      this.toggleDeliveries(w);
    });
  }

  copy(value: string): void {
    navigator.clipboard?.writeText(value).then(() => this.copied.set(true));
  }

  deliveryBadge(status: WebhookDelivery['status']): string {
    return status === 'DELIVERED' ? 'bg-success-subtle text-success' : status === 'FAILED' ? 'bg-danger-subtle text-danger' : 'bg-warning-subtle text-warning';
  }

  private loadKeys(): void {
    this.dev.listKeys().subscribe({ next: (k) => this.keys.set(k), error: (err) => this.fail(err) });
  }

  private loadWebhooks(): void {
    this.dev.listWebhooks().subscribe({ next: (w) => this.webhooks.set(w), error: (err) => this.fail(err) });
  }

  private run<T>(obs: import('rxjs').Observable<T>, done: (value: T) => void): void {
    this.busy.set(true);
    this.error.set(null);
    this.copied.set(false);
    obs.subscribe({
      next: (value) => {
        this.busy.set(false);
        done(value);
      },
      error: (err) => {
        this.busy.set(false);
        this.fail(err);
      },
    });
  }

  private fail(err: unknown): void {
    this.error.set(apiErrorMessage(err, 'Something went wrong.'));
  }
}
