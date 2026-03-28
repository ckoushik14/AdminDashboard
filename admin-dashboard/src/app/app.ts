import { Component, signal, inject, effect, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  router = inject(Router);
  http = inject(HttpClient);
  protected readonly title = signal('admin-dashboard');
  
  // Use a signal for the role so the UI updates instantly
  userRole = signal<string>('user');
  showSidebar = signal<boolean>(false);

  constructor() {
    this.updateAuthState();
    
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.updateAuthState();
    });
  }

  private updateAuthState() {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      this.showSidebar.set(this.router.url !== '/login');
      
      if (token && (this.router.url !== '/login')) {
        // Fetch fresh profile to sync role
        this.http.get<any>('http://localhost:5000/api/auth/me').subscribe({
          next: (res) => {
            if (res.data?.user?.role) {
              this.userRole.set(res.data.user.role);
              localStorage.setItem('role', res.data.user.role);
            }
          },
          error: () => {
            this.logout();
          }
        });
      } else {
        this.userRole.set(localStorage.getItem('role') || 'user');
      }
    }
  }

  logout() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      this.updateAuthState();
      this.router.navigate(['/login']);
    }
  }
}
