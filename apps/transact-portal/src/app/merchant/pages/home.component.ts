import { Component, inject } from '@angular/core';
import { MerchantContextService } from '../merchant-context.service';

@Component({
  standalone: true,
  selector: 'app-merchant-home',
  template: `
    @if (context.me(); as me) {
      <div class="mb-4">
        <h4 class="mb-1">{{ me.merchant.name }}</h4>
        <p class="text-muted mb-0">Welcome, {{ me.name }}.</p>
      </div>
      @if (me.merchant.status !== 'ACTIVE') {
        <div class="alert alert-danger">This merchant account is suspended. Contact Golink.</div>
      } @else if (me.merchant.kybStatus !== 'APPROVED') {
        <div class="alert alert-warning">
          Your business verification (KYB) is <strong>{{ me.merchant.kybStatus }}</strong>. Live payments open once Golink approves it.
        </div>
      }
    } @else {
      <div class="text-muted">Loading…</div>
    }
  `,
})
export class MerchantHomeComponent {
  readonly context = inject(MerchantContextService);
}
