import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TokenStorageService } from './token-storage.service';

export const staffGuard: CanActivateFn = () => {
  const tokens = inject(TokenStorageService);
  const router = inject(Router);
  if (tokens.getStaffToken()) return true;
  return router.parseUrl('/admin/login');
};

export const clientGuard: CanActivateFn = () => {
  const tokens = inject(TokenStorageService);
  const router = inject(Router);
  if (tokens.getClientToken()) return true;
  return router.parseUrl('/client/login');
};
