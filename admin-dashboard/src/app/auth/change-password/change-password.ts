import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './change-password.html'
})
export class ChangePasswordComponent {
  oldPassword = '';
  newPassword = '';
  confirmPassword = '';
  loading = false;
  error = '';
  success = '';
  
  http = inject(HttpClient);
  router = inject(Router);

  submit() {
    if (this.newPassword !== this.confirmPassword) {
      this.error = "New passwords don't match!";
      return;
    }
    this.loading = true;
    this.error = '';
    this.success = '';

    this.http.post<any>('http://localhost:5000/api/users/change-password', {
      oldPassword: this.oldPassword,
      newPassword: this.newPassword
    }).subscribe({
      next: (res) => {
        this.success = 'Password changed successfully!';
        this.loading = false;
        this.oldPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
        setTimeout(() => this.router.navigate(['/dashboard']), 2000);
      },
      error: (err) => {
        this.error = err.error?.msg || 'Failed to change password';
        this.loading = false;
      }
    });
  }
}
