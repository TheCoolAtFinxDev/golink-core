import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CollectApi } from './collect-api';

@Component({
  imports: [FormsModule],
  template: `
    <section class="login-layout">
      <div class="intro"><p class="eyebrow">YOUR COLLECTION WORKSPACE</p><h1>A clearer view<br>of every collection.</h1><p>Manage your customers, keep bills organized, and follow payments in one place.</p><div class="intro-note">Customers <span>→</span> Bills <span>→</span> Payments</div></div>
      <form class="panel login-panel" #form="ngForm" (ngSubmit)="signIn()">
        <p class="eyebrow">WELCOME BACK</p><h2>Sign in to Collect</h2><p class="muted">Use your GoLink Collect account to continue.</p>
        @if (expired) { <p role="status" class="notice">Your session ended. Sign in to continue.</p> }
        @if (error()) { <p role="alert" class="error">{{ error() }}</p> }
        <label>Email address<input name="email" type="email" autocomplete="username" required email [(ngModel)]="email"></label>
        <label>Password<input name="password" type="password" autocomplete="current-password" required [(ngModel)]="password"></label>
        <button class="primary full" [disabled]="form.invalid || busy()">{{ busy() ? 'Signing in…' : 'Sign in' }}</button>
        <p class="small muted">Need access? Contact your organization administrator.</p>
      </form>
    </section>`,
})
export class Login {
  private readonly api = inject(CollectApi);
  private readonly router = inject(Router);
  readonly expired = inject(ActivatedRoute).snapshot.queryParamMap.has('expired');
  email = ''; password = ''; readonly busy = signal(false); readonly error = signal('');
  async signIn() {
    if (this.busy()) return;
    this.busy.set(true); this.error.set('');
    try { await this.api.login(this.email.trim(), this.password); await this.router.navigateByUrl('/organizations'); }
    catch { this.api.clear(); this.error.set('Unable to sign in. Check your details and connection, then try again.'); }
    finally { this.password = ''; this.busy.set(false); }
  }
}
