import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TokenStorageService } from './token-storage.service';

const PUBLIC_CLIENT_ENDPOINTS = ['/api/client-auth/oidc/authorize-url', '/api/client-auth/oidc/callback', '/api/client-auth/accept-invite'];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokens = inject(TokenStorageService);

  const isStaffCall = req.url.startsWith('/api/admin') || req.url.startsWith('/api/staff-auth');
  const isPublicClientCall = PUBLIC_CLIENT_ENDPOINTS.some((path) => req.url.startsWith(path));
  const isClientCall = (req.url.startsWith('/api/client-portal') || req.url.startsWith('/api/client-auth')) && !isPublicClientCall;

  let token: string | null = null;
  if (isStaffCall) token = tokens.getStaffToken();
  else if (isClientCall) token = tokens.getClientToken();

  if (!token) return next(req);
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
