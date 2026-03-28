import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users.html'
})
export class Users implements OnInit {
  users = signal<any[]>([]);
  searchTerm = signal<string>('');
  loading = signal<boolean>(true);
  error = signal<string>('');
  
  // Create User Modal state
  showCreateModal = signal<boolean>(false);
  isSaving = signal<boolean>(false);
  newUser = signal<any>({ name: '', email: '', role: 'user' });

  http = inject(HttpClient);

  get isAdmin() {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('role') === 'admin';
    }
    return false;
  }

  // Filtered Users helper
  get filteredUsers() {
    const term = this.searchTerm().toLowerCase();
    return this.users().filter(u => 
      u.name.toLowerCase().includes(term) || 
      u.email.toLowerCase().includes(term)
    );
  }

  ngOnInit() {
    this.fetchUsers();
  }

  fetchUsers() {
    if (typeof window !== 'undefined') {
      this.http.get<any>('http://localhost:5000/api/users').subscribe({
        next: (res) => {
          this.users.set(res.data?.users || res.data || []);
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set('Failed to load users. ' + (err.error?.msg || ''));
          this.loading.set(false);
        }
      });
    }
  }

  toggleMfa(user: any) {
    const originalState = user.mfaEnabled;
    user.mfaEnabled = !originalState; // optimistic update
    
    this.http.patch(`http://localhost:5000/api/users/${user._id}`, {
      mfaEnabled: user.mfaEnabled
    }).subscribe({
      next: () => {},
      error: () => {
        user.mfaEnabled = originalState; // revert on error
        alert('Failed to toggle MFA');
      }
    });
  }

  deleteUser(id: string) {
    if (confirm('Are you sure you want to delete this user?')) {
      this.http.delete(`http://localhost:5000/api/users/${id}`).subscribe({
        next: () => {
          this.users.set(this.users().filter(u => u._id !== id));
        },
        error: (err) => alert('Failed to delete user: ' + (err.error?.msg || ''))
      });
    }
  }

  saveUser() {
    const data = this.newUser();
    if (!data.name || !data.email || !data.role) {
      alert('Please fill all fields');
      return;
    }

    this.isSaving.set(true);
    this.http.post<any>('http://localhost:5000/api/users', data).subscribe({
      next: (res) => {
        alert(res.msg || 'User created successfully! Password sent to email.');
        this.fetchUsers(); // refresh list
        this.showCreateModal.set(false);
        this.resetForm();
        this.isSaving.set(false);
      },
      error: (err) => {
        alert('Failed to create user: ' + (err.error?.msg || 'Server error'));
        this.isSaving.set(false);
      }
    });
  }

  resetForm() {
    this.newUser.set({ name: '', email: '', role: 'user' });
  }
}