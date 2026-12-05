import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { CollectApi } from './collect-api';

@Component({
  selector: 'app-root', imports: [RouterLink, RouterOutlet],
  template: `
    <a class="skip" href="#main">Skip to content</a>
    <header class="topbar"><a class="brand" routerLink="/organizations"><span class="brand-icon">g</span> GoLink <span>Collect</span></a>
      @if (api.session(); as session) {
        <div class="account"><span>{{ session.email }}</span><button class="quiet" (click)="api.logout()">Sign out</button></div>
      }
    </header>
    <main id="main" tabindex="-1"><router-outlet /></main>
    <footer>GoLink Collect <span>Collection management</span></footer>
  `,
})
export class App { readonly api = inject(CollectApi); }
