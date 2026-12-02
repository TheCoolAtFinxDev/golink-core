import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="text-center py-5">
      <i class="ri-compass-discover-line display-4 text-muted"></i>
      <h4 class="mt-3">Page not found</h4>
      <p class="text-muted">The address you opened doesn't exist, or you don't have access to it.</p>
      <a routerLink="/portal/dashboard" class="btn btn-primary">Back to dashboard</a>
    </div>
  `,
})
export class NotFoundComponent {}
