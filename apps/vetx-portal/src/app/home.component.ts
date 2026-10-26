import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  selector: 'app-home',
  template: `
    <div class="center-page">
      <div class="auth-card" style="text-align: center;">
        <h2>Golink VetX</h2>
        <p class="muted" style="margin-top: 0; margin-bottom: 1.5rem;">Verification-as-a-service</p>
        <a routerLink="/admin/login" class="btn" style="width: 100%; margin-bottom: 0.6rem;">Staff admin</a>
        <a routerLink="/client/login" class="btn btn-primary" style="width: 100%;">Client dashboard</a>
      </div>
    </div>
  `,
})
export class HomeComponent {}
