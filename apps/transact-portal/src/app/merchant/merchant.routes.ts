import { Routes } from '@angular/router';
import { merchantAuthGuard } from './merchant.guard';
import { MerchantAcceptInviteComponent } from './pages/accept-invite.component';
import { MerchantCallbackComponent } from './pages/callback.component';
import { MerchantHomeComponent } from './pages/home.component';
import { MerchantLayoutComponent } from './pages/layout.component';
import { MerchantLoginComponent } from './pages/login.component';
import { MerchantDevelopersComponent } from './pages/developers.component';
import { MerchantTeamComponent } from './pages/team.component';
import { MerchantPaymentDetailComponent } from './pages/payment-detail.component';
import { MerchantPaymentsComponent } from './pages/payments.component';

// Merchant self-service, separate from the staff /portal: own guard, own
// session and its own HTTP client (see MerchantApiService).
export const MERCHANT_ROUTES: Routes = [
  { path: 'login', component: MerchantLoginComponent },
  { path: 'callback', component: MerchantCallbackComponent },
  { path: 'accept-invite', component: MerchantAcceptInviteComponent },
  {
    path: '',
    component: MerchantLayoutComponent,
    canActivate: [merchantAuthGuard],
    children: [
      { path: '', component: MerchantHomeComponent },
      { path: 'payments', component: MerchantPaymentsComponent },
      { path: 'payments/:id', component: MerchantPaymentDetailComponent },
      { path: 'developers', component: MerchantDevelopersComponent },
      { path: 'team', component: MerchantTeamComponent },
    ],
  },
];
