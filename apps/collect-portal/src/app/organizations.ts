import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CollectApi } from './collect-api';

@Component({
  imports: [FormsModule, RouterLink],
  template: `
    <section class="page"><p class="eyebrow">WORKSPACE</p><h1>Your organizations</h1><p class="muted">Choose an organization to manage its customers and collections.</p>
    <label class="search">Find an organization<input type="search" placeholder="Search by name or code" [ngModel]="query()" (ngModelChange)="query.set($event)"></label>
    <div class="org-grid">
      @for (membership of memberships(); track membership.organization.id) {
        <a class="panel org-card" [routerLink]="['/organizations', membership.organization.id, 'customers']">
          <span class="org-icon">{{ membership.organization.name.slice(0, 1) }}</span><span class="badge">{{ membership.role }}</span>
          <h2>{{ membership.organization.name }}</h2><p class="muted">{{ membership.organization.code }}</p><span class="org-open">Open workspace <span aria-hidden="true">↗</span></span>
        </a>
      } @empty {
        <div class="panel empty"><h2>{{ query() ? 'No matching organizations' : 'No organization access yet' }}</h2><p>{{ query() ? 'Try a different name or code.' : 'Ask your administrator to add you to an active organization.' }}</p></div>
      }
    </div></section>`,
})
export class Organizations {
  readonly api = inject(CollectApi); readonly query = signal('');
  readonly memberships = computed(() => (this.api.session()?.memberships ?? []).filter(m => `${m.organization.name} ${m.organization.code}`.toLowerCase().includes(this.query().toLowerCase())));
}
