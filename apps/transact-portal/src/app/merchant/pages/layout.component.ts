import { Component, OnDestroy, OnInit, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MerchantContextService } from '../merchant-context.service';
import { MerchantSessionService } from '../merchant-session.service';

export interface MerchantNavItem {
  path: string;
  label: string;
  icon: string;
  adminOnly?: boolean;
}

// Screens are added here as the merchant work packages land.
export const MERCHANT_NAV: MerchantNavItem[] = [
  { path: '/merchant', label: 'Dashboard', icon: 'ri-dashboard-line' },
  { path: '/merchant/payments', label: 'Payments', icon: 'ri-exchange-dollar-line' },
  { path: '/merchant/developers', label: 'Developers', icon: 'ri-code-s-slash-line' },
  { path: '/merchant/team', label: 'Team', icon: 'ri-team-line' },
];

@Component({
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-merchant-layout',
  template: `
    <div class="merchant-shell min-vh-100 bg-light">
      <nav class="navbar navbar-expand bg-white border-bottom px-3 py-2">
        <a routerLink="/merchant" class="navbar-brand d-flex align-items-center gap-2">
          <img src="assets/images/logo-dark.png" alt="Golink" height="22" />
          <span class="badge bg-primary-subtle text-primary fw-medium d-none d-sm-inline">Merchant</span>
        </a>
        <ul class="navbar-nav me-auto gap-1 flex-wrap">
          @for (item of nav(); track item.path) {
            <li class="nav-item">
              <a class="nav-link px-2" [routerLink]="item.path" routerLinkActive="active fw-semibold"
                [routerLinkActiveOptions]="{ exact: item.path === '/merchant' }">
                <i [class]="item.icon + ' me-1'"></i>{{ item.label }}
              </a>
            </li>
          }
        </ul>
        <div class="d-flex align-items-center gap-3">
          @if (context.me(); as me) {
            <div class="text-end d-none d-md-block lh-sm">
              <div class="fw-semibold small">{{ me.merchant.name }}</div>
              <div class="text-muted small">{{ me.email }} · {{ me.role }}</div>
            </div>
          }
          <button type="button" class="btn btn-sm btn-light" (click)="signOut()">Sign out</button>
        </div>
      </nav>
      <main class="container-fluid py-4 px-3 px-md-4">
        <router-outlet />
      </main>
    </div>
  `,
})
export class MerchantLayoutComponent implements OnInit, OnDestroy {
  readonly context = inject(MerchantContextService);
  private readonly session = inject(MerchantSessionService);
  private readonly router = inject(Router);
  private expiryTimer?: ReturnType<typeof setTimeout>;

  readonly nav = computed(() => MERCHANT_NAV.filter((i) => !i.adminOnly || this.context.me()?.role === 'ADMIN'));

  ngOnInit(): void {
    this.context.load().subscribe();
    // Sign out exactly when the session token expires, not on the next failed call.
    this.expiryTimer = setTimeout(() => this.endSession(true), this.session.remainingMs());
  }

  ngOnDestroy(): void {
    clearTimeout(this.expiryTimer);
  }

  signOut(): void {
    this.endSession(false);
  }

  private endSession(expired: boolean): void {
    this.session.clear();
    this.context.me.set(null);
    this.router.navigate(['/merchant/login'], expired ? { queryParams: { expired: 1 } } : {});
  }
}
