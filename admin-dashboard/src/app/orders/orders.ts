import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  providers: [DatePipe],
  templateUrl: './orders.html'
})
export class Orders implements OnInit {
  orders = signal<any[]>([]);
  products = signal<any[]>([]);
  loading = signal<boolean>(true);
  error = signal<string>('');
  submitting = signal<boolean>(false);
  
  newOrderTitle = '';
  newOrderDesc = '';
  newOrderAmount = 0;
  
  userRole = typeof window !== 'undefined' ? localStorage.getItem('role') || 'user' : 'user';

  http = inject(HttpClient);

  ngOnInit() {
    if (typeof window !== 'undefined') {
      this.fetchOrders();
      this.fetchProducts();
    }
  }

  fetchOrders() {
    this.http.get<any>('http://localhost:5000/api/orders').subscribe({
      next: (res) => {
        this.orders.set(res.data?.orders || res.data || []);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load orders. ' + (err.error?.msg || ''));
        this.loading.set(false);
      }
    });
  }

  fetchProducts() {
    this.http.get<any>('http://localhost:5000/api/products').subscribe({
      next: (res) => {
        this.products.set(res.data?.products || res.data || []);
      }
    });
  }

  onProductSearch() {
    const match = this.products().find(p => p.name.toLowerCase() === this.newOrderTitle.toLowerCase());
    if (match) {
      this.newOrderDesc = match.description || '';
      this.newOrderAmount = match.price || 0;
    }
  }

  placeOrder() {
    if (!this.newOrderTitle) return;
    this.submitting.set(true);
    this.http.post('http://localhost:5000/api/orders', {
      title: this.newOrderTitle,
      description: this.newOrderDesc,
      totalAmount: this.newOrderAmount
    }).subscribe({
      next: () => {
        this.submitting.set(false);
        this.newOrderTitle = '';
        this.newOrderDesc = '';
        this.newOrderAmount = 0;
        this.fetchOrders(); // reload orders
      },
      error: () => {
        this.submitting.set(false);
        alert('Failed to place order.');
      }
    });
  }
}
