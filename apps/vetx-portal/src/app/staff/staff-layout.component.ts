import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { StaffAuthService } from '../core/auth/staff-auth.service';

@Component({
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-staff-layout',
  template: `
    <div class="shell">
      <nav class="sidenav">
        <div class="brand">Golink VetX<small>Staff Admin</small></div>
        <a routerLink="/admin/clients" routerLinkActive="active">Clients</a>
        <a routerLink="/admin/kyc-cases" routerLinkActive="active">KYC Cases</a>
        <div class="spacer"></div>
        <a href="#" (click)="logout($event)">Sign out</a>
      </nav>
      <div class="main">
        <router-outlet></router-outlet>
      </div>
    </div>
  `,
})
export class StaffLayoutComponent {
  private readonly auth = inject(StaffAuthService);

  logout(event: Event): void {
    event.preventDefault();
    this.auth.logout();
  }
}
