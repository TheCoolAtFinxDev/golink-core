import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ClientAuthService } from '../core/auth/client-auth.service';

@Component({
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-client-layout',
  template: `
    <div class="shell">
      <nav class="sidenav">
        <div class="brand">Golink VetX<small>{{ auth.currentUser()?.name || 'Client Dashboard' }}</small></div>
        <a routerLink="/client/kyc-cases" routerLinkActive="active">My Cases</a>
        <a routerLink="/client/requirements" routerLinkActive="active">Checklist</a>
        @if (auth.currentUser()?.role === 'ADMIN') {
          <a routerLink="/client/team" routerLinkActive="active">Team</a>
        }
        <div class="spacer"></div>
        <a href="#" (click)="logout($event)">Sign out</a>
      </nav>
      <div class="main">
        <router-outlet></router-outlet>
      </div>
    </div>
  `,
})
export class ClientLayoutComponent {
  readonly auth = inject(ClientAuthService);

  constructor() {
    if (!this.auth.currentUser()) {
      this.auth.loadMe().catch(() => this.auth.logout());
    }
  }

  logout(event: Event): void {
    event.preventDefault();
    this.auth.logout();
  }
}
