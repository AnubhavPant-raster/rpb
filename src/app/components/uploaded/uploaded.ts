import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { OrdersService } from '../../services/pending-orders';

@Component({
  selector: 'app-uploaded',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './uploaded.html',
  styleUrl: './uploaded.css',
})

export class Uploaded implements OnInit {
  startDate = '';
  endDate = '';
  searchLab = '';

  page = 0;
  size = 50;
  totalPages = 0;

  originalData: any[] = [];
  filteredData: any[] = [];

  canSearchLab = false;

  constructor(private uploadedOrdersService: OrdersService) {}

  ngOnInit() {
    this.loadAllUploadedOrders();
  }

  loadAllUploadedOrders() {
    this.uploadedOrdersService.getUploadedOrders().subscribe({
      next: (data: any) => {
        this.originalData = Array.isArray(data) ? data : (data.content || []);
        this.filteredData = [...this.originalData];
        this.canSearchLab = false;
      },
      error: err => console.error('Error loading uploaded orders:', err)
    });
  }

  searchUploadedOrders(targetPage: number = this.page) {
    if (!this.startDate || !this.endDate) {
      alert('Please select both From Date and To Date.');
      return;
    }

    if (targetPage < 0) targetPage = 0;
    if (this.totalPages && targetPage > this.totalPages - 1) {
      targetPage = this.totalPages - 1;
    }

    this.page = targetPage;

    this.uploadedOrdersService
      .searchUploadedOrders(this.startDate, this.endDate, this.page, this.size)
      .subscribe({
        next: (data: any) => {
          this.originalData = data.content || [];
          this.filteredData = [...this.originalData];

          this.totalPages = data.totalPages ?? 0;
          this.canSearchLab = true;  
        },
        error: err => console.error('Uploaded search error:', err)
      });
  }

  applySearchFilter() {
    if (!this.canSearchLab) return;
    const s = this.searchLab.trim().toLowerCase();
    this.filteredData = this.originalData.filter(item =>
      !s || item.labNumber?.toString().toLowerCase().includes(s)
    );
  }

  resetLabSearch() {
    this.canSearchLab = false;
    this.searchLab = '';
  }
}
