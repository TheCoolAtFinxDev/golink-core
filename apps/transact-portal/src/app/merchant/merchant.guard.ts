import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MerchantSessionService } from './merchant-session.service';

export const merchantAuthGuard: CanActivateFn = () => {
  const session = inject(MerchantSessionService);
  return session.isActive() ? true : inject(Router).createUrlTree(['/merchant/login']);
};

/** ADMIN-only merchant screens (team management, API keys). */
export const merchantAdminGuard: CanActivateFn = () => {
  const session = inject(MerchantSessionService);
  return session.user()?.role === 'ADMIN' ? true : inject(Router).createUrlTree(['/merchant']);
};
