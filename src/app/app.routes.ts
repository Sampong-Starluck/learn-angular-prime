import { Routes } from '@angular/router';
import {Layout} from './layout/layout';
import {Login} from './views/login/login';
import {AuthService} from './core/service/auth.service';
import {authGuard} from './guard/auth-guard';

export const routes: Routes = [
  {
    path: 'auth',
    component: Login,
  },
  {
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./views/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'customer',
        loadComponent: () =>
          import('./views/customer/customer').then((m) => m.Customer),
      },
      {
        path: 'customer/add-new',
        loadComponent: () =>
          import('./views/customer/add-customer/add-customer').then(m => m.AddCustomer)
      }
    ],
  },
  { path: '', redirectTo: 'login', pathMatch: 'full' }
];
