import { Route } from '@angular/router';
import { sessionGuard } from './collect-api';

export const appRoutes: Route[] = [
  { path: 'login', loadComponent: () => import('./login').then(m => m.Login) },
  { path: 'organizations', canActivate: [sessionGuard], loadComponent: () => import('./organizations').then(m => m.Organizations) },
  { path: 'organizations/:organizationId/bills/:billId', canActivate: [sessionGuard], runGuardsAndResolvers: 'always', loadComponent: () => import('./bill-detail').then(m => m.BillDetail) },
  { path: 'organizations/:organizationId/:section', canActivate: [sessionGuard], runGuardsAndResolvers: 'always', loadComponent: () => import('./workspace').then(m => m.Workspace) },
  { path: '', pathMatch: 'full', redirectTo: 'organizations' },
  { path: '**', redirectTo: 'organizations' },
];
