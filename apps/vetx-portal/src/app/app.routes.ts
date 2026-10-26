import { Route } from '@angular/router';
import { staffGuard, clientGuard } from './core/auth/guards';

export const appRoutes: Route[] = [
  {
    path: '',
    loadComponent: () => import('./home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'admin/login',
    loadComponent: () => import('./staff/staff-login.component').then((m) => m.StaffLoginComponent),
  },
  {
    path: 'admin',
    canActivate: [staffGuard],
    loadComponent: () => import('./staff/staff-layout.component').then((m) => m.StaffLayoutComponent),
    children: [
      { path: '', redirectTo: 'clients', pathMatch: 'full' },
      { path: 'clients', loadComponent: () => import('./staff/clients-list.component').then((m) => m.ClientsListComponent) },
      { path: 'clients/:id', loadComponent: () => import('./staff/client-detail.component').then((m) => m.ClientDetailComponent) },
      { path: 'kyc-cases', loadComponent: () => import('./staff/cases-list.component').then((m) => m.AdminCasesListComponent) },
      { path: 'kyc-cases/:id', loadComponent: () => import('./staff/case-detail.component').then((m) => m.AdminCaseDetailComponent) },
    ],
  },
  {
    path: 'client/login',
    loadComponent: () => import('./client/client-login.component').then((m) => m.ClientLoginComponent),
  },
  {
    path: 'client/callback',
    loadComponent: () => import('./client/client-callback.component').then((m) => m.ClientCallbackComponent),
  },
  {
    path: 'client/accept-invite',
    loadComponent: () => import('./client/accept-invite.component').then((m) => m.AcceptInviteComponent),
  },
  {
    path: 'client',
    canActivate: [clientGuard],
    loadComponent: () => import('./client/client-layout.component').then((m) => m.ClientLayoutComponent),
    children: [
      { path: '', redirectTo: 'kyc-cases', pathMatch: 'full' },
      { path: 'kyc-cases', loadComponent: () => import('./client/cases-list.component').then((m) => m.ClientCasesListComponent) },
      { path: 'kyc-cases/:id', loadComponent: () => import('./client/case-detail.component').then((m) => m.ClientCaseDetailComponent) },
      { path: 'requirements', loadComponent: () => import('./client/requirements-list.component').then((m) => m.RequirementsListComponent) },
      { path: 'team', loadComponent: () => import('./client/team.component').then((m) => m.TeamComponent) },
    ],
  },
];
