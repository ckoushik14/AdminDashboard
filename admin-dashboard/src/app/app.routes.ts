import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login';
import { DashboardComponent } from './dashboard/dashboard';
import { Users } from './users/users';
import { Products } from './products/products';
import { Orders } from './orders/orders';
import { ChangePasswordComponent } from './auth/change-password/change-password';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'change-password', component: ChangePasswordComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'users', component: Users },
  { path: 'products', component: Products },
  { path: 'orders', component: Orders },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'dashboard' }
];