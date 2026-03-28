import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './dashboard.html'
})
export class DashboardComponent implements OnInit {
  stats = signal<any>(null);
  loading = signal<boolean>(true);
  error = signal<string>('');
  
  // Data Signals
  orderChartData = signal<ChartData<'bar'>>({ labels: [], datasets: [] });
  userChartData = signal<ChartData<'pie'>>({ labels: [], datasets: [] });
  salesChartData = signal<ChartData<'line'>>({ labels: [], datasets: [] });
  recentOrders = signal<any[]>([]);

  chartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'top' }
    }
  };

  lineChartOptions: ChartConfiguration['options'] = {
    ...this.chartOptions,
    scales: {
      y: { beginAtZero: true, grid: { display: false } },
      x: { grid: { display: false } }
    },
    elements: {
      line: { tension: 0.4, borderWidth: 3, fill: 'origin', backgroundColor: 'rgba(99, 102, 241, 0.1)' },
      point: { radius: 4, hitRadius: 10 }
    }
  };

  http = inject(HttpClient);
  router = inject(Router);

  ngOnInit() {
    if (typeof window !== 'undefined') {
      const role = localStorage.getItem('role') || 'user';
      if (role !== 'admin' && role !== 'manager') {
        this.router.navigate(['/products']);
        return; // Break out of initialization if no access
      }
      this.fetchData();
    }
  }

  fetchData() {
    // 1. Fetch Basic Stats
    this.http.get<any>('http://localhost:5000/api/analytics').subscribe({
      next: (res) => {
        this.stats.set(res.data || res);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load dashboard statistics');
        this.loading.set(false);
      }
    });

    // 2. Fetch Orders by Status for Bar Chart
    this.http.get<any>('http://localhost:5000/api/analytics/status').subscribe({
      next: (res) => {
        const labels = res.data.map((item: any) => item._id);
        const counts = res.data.map((item: any) => item.count);
        this.orderChartData.set({
          labels,
          datasets: [{ 
            data: counts, 
            label: 'Orders',
            backgroundColor: ['#6366f1', '#38bdf8', '#818cf8', '#f87171'],
            borderRadius: 8,
            borderSkipped: false,
            barThickness: 32
          }]
        });
      }
    });

    // 3. Fetch Users by Role for Pie Chart
    this.http.get<any>('http://localhost:5000/api/analytics/roles').subscribe({
      next: (res) => {
        const labels = res.data.map((item: any) => item._id);
        const counts = res.data.map((item: any) => item.count);
        this.userChartData.set({
          labels,
          datasets: [{ 
            data: counts,
            backgroundColor: ['#4f46e5', '#0ea5e9', '#6366f1'],
            hoverOffset: 12,
            borderWidth: 0
          }]
        });
      }
    });

    // 4. Fetch Sales Trend for Line Chart
    this.http.get<any>('http://localhost:5000/api/analytics/last7days').subscribe({
      next: (res) => {
        const labels = res.data.map((item: any) => item._id);
        const counts = res.data.map((item: any) => item.count);
        this.salesChartData.set({
          labels,
          datasets: [{ 
            data: counts, 
            label: 'Daily Orders',
            borderColor: '#6366f1',
            borderWidth: 4,
            pointBackgroundColor: '#ffffff',
            pointBorderColor: '#6366f1',
            pointBorderWidth: 2,
            pointRadius: 6,
            pointHoverRadius: 8,
            fill: true,
            backgroundColor: 'rgba(99, 102, 241, 0.08)',
            tension: 0.4
          }]
        });
      }
    });

    // 5. Fetch Recent Orders for Activity List
    this.http.get<any>('http://localhost:5000/api/orders').subscribe({
      next: (res) => {
        const orders = res.data?.orders || res.data || [];
        this.recentOrders.set(orders.slice(0, 5));
      }
    });
  }
}