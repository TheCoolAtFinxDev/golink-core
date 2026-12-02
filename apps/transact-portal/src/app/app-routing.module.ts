import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { LayoutComponent } from './layouts/layout.component';

// Auth
import { AuthGuard } from './core/guards/auth.guard';

const routes: Routes = [
  // Merchant self-service - matched before the staff layout's catch-all ''.
  { path: 'merchant', loadChildren: () => import('./merchant/merchant.routes').then(m => m.MERCHANT_ROUTES) },
  { path: 'auth', loadChildren: () => import('./account/account.module').then(m => m.AccountModule) },
  { path: 'pay', loadChildren: () => import('./pay/pay.module').then(m => m.PayModule) },
  // Last: the staff layout, whose children end in a '**' not-found page.
  { path: '', component: LayoutComponent, loadChildren: () => import('./pages/pages.module').then(m => m.PagesModule), canActivate: [AuthGuard] },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
