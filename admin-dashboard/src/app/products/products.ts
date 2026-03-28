import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './products.html'
})
export class Products implements OnInit {
  products = signal<any[]>([]);
  loading = signal<boolean>(true);
  error = signal<string>('');
  submitting = signal<boolean>(false);

  newProductName = '';
  newProductCategory = '';
  newProductPrice = 0;
  newProductStock = 0;

  userRole = typeof window !== 'undefined' ? localStorage.getItem('role') || 'user' : 'user';

  http = inject(HttpClient);

  ngOnInit() {
    if (typeof window !== 'undefined') {
      this.http.get<any>('http://localhost:5000/api/products').subscribe({
        next: (res) => {
          this.products.set(res.data?.products || res.data || []);
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set('Failed to load products. ' + (err.error?.msg || ''));
          this.loading.set(false);
        }
      });
    }
  }

  addProduct() {
    if (!this.newProductName) return;
    this.submitting.set(true);
    this.http.post('http://localhost:5000/api/products', {
      name: this.newProductName,
      category: this.newProductCategory || 'General',
      price: this.newProductPrice,
      stock: this.newProductStock
    }).subscribe({
      next: () => {
        this.submitting.set(false);
        this.newProductName = '';
        this.newProductCategory = '';
        this.newProductPrice = 0;
        this.newProductStock = 0;
        this.ngOnInit();
      },
      error: () => {
        this.submitting.set(false);
        alert('Failed to add product');
      }
    });
  }

  deleteProduct(id: string) {
    if (confirm('Are you sure you want to delete this product?')) {
      this.http.delete(`http://localhost:5000/api/products/${id}`).subscribe({
        next: () => {
          this.products.set(this.products().filter(p => p._id !== id));
        },
        error: () => alert('Failed to delete product')
      });
    }
  }

  updateStock(id: string, currentStock: number) {
    const newStock = prompt('Enter new stock quantity:', currentStock.toString());
    if (newStock !== null) {
      this.http.patch(`http://localhost:5000/api/products/${id}`, {
        stock: parseInt(newStock)
      }).subscribe({
        next: () => this.ngOnInit(),
        error: () => alert('Failed to update stock')
      });
    }
  }
}
