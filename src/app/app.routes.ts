import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { Shell } from './layout/shell';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/login/login').then((m) => m.Login),
  },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'quote', pathMatch: 'full' },
      { path: 'quote', loadComponent: () => import('./features/quote/quote').then((m) => m.Quote) },
      { path: 'plans', loadComponent: () => import('./features/plans/plans').then((m) => m.Plans) },
      {
        path: 'customers',
        loadComponent: () => import('./features/customers/customers').then((m) => m.Customers),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
