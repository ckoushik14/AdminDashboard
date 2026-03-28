import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html'
})
export class LoginComponent implements OnInit {
  email = '';
  password = '';
  otp = '';
  mfaRequired = false;
  error = '';
  loading = false;

  http = inject(HttpClient);
  router = inject(Router);

  ngOnInit() {
    if (typeof window !== 'undefined' && localStorage.getItem('token')) {
      const role = localStorage.getItem('role') || 'user';
      this.router.navigate([role === 'admin' || role === 'manager' ? '/dashboard' : '/products']);
    }
  }

  login() {
    if (this.mfaRequired) {
      this.verifyMfa();
      return;
    }

    this.loading = true;
    this.error = '';
    this.http.post<any>('http://localhost:5000/api/auth/login', {
      email: this.email,
      password: this.password
    }).subscribe({
      next: (res) => {
        if (res.data?.mfaRequired) {
          this.mfaRequired = true;
          this.loading = false;
        } else if (res.data?.token) {
          localStorage.setItem('token', res.data.token);
          if (res.data.user?.role) {
            localStorage.setItem('role', res.data.user.role);
          }
          const role = res.data.user?.role || localStorage.getItem('role') || 'user';
          this.router.navigate([role === 'admin' || role === 'manager' ? '/dashboard' : '/products']);
        } else {
          this.loading = false;
          this.error = 'No token received';
        }
      },
      error: (err) => {
        this.error = err.error?.msg || err.message || 'Login failed';
        this.loading = false;
      }
    });
  }

  verifyMfa() {
    this.loading = true;
    this.error = '';
    this.http.post<any>('http://localhost:5000/api/auth/verify-mfa', {
      email: this.email,
      code: this.otp
    }).subscribe({
      next: (res) => {
        if (res.data?.token) {
          localStorage.setItem('token', res.data.token);
          if (res.data.user?.role) {
            localStorage.setItem('role', res.data.user.role);
          }
          const role = res.data.user?.role || localStorage.getItem('role') || 'user';
          this.router.navigate([role === 'admin' || role === 'manager' ? '/dashboard' : '/products']);
        }
      },
      error: (err) => {
        this.error = err.error?.msg || 'Invalid OTP';
        this.loading = false;
      }
    });
  }
}