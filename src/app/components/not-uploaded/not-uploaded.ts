import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { OrdersService } from '../../services/pending-orders';

@Component({
  selector: 'app-not-uploaded',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './not-uploaded.html',
  styleUrl: './not-uploaded.css',
})
export class NotUploaded implements OnInit {
  startDate: string = '';
  endDate: string = '';

  
  page = 0;          
  size = 50;         
  totalPages = 0;    

  originalData: any[] = [];
  filteredData: any[] = [];

  selected: { [key: number]: boolean } = {};

  constructor(private pendingOrdersService: OrdersService) {}

  ngOnInit() {
    this.loadAllPendingOrders(); 
  }

  loadAllPendingOrders() {
    this.pendingOrdersService.getPendingOrders().subscribe({
      next: (data: any) => {
        
        this.originalData = Array.isArray(data) ? data : (data.content || []);
        this.filteredData = [...this.originalData];
        this.initializeSelection();
      },
      error: err => console.error('Error loading pending orders:', err)
    });
  }

  
  searchPendingOrders(targetPage: number = this.page) {
    if (!this.startDate || !this.endDate) {
      alert('Please select both From Date and To Date.');
      return;
    }

    
    if (targetPage < 0) targetPage = 0;
    if (this.totalPages && targetPage > this.totalPages - 1) {
      targetPage = this.totalPages - 1;
    }

    this.page = targetPage;

    this.pendingOrdersService
      .searchPendingOrdersByDate(this.startDate, this.endDate, this.page, this.size)
      .subscribe({
        next: (data: any) => {
          
          this.originalData = data.content || [];
          this.filteredData = [...this.originalData];

          this.totalPages = data.totalPages ?? 0;   
          this.initializeSelection();
        },
        error: err => console.error('Error fetching pending orders:', err)
      });
  }

  resetSelections() {
    this.selected = {};
  }

  initializeSelection() {
    this.selected = {};
    this.filteredData.forEach(item => {
      if (item.labNumber != null) {
        this.selected[item.labNumber] = false;
      }
    });
  }

  resendAll() {
    const allLabs = this.filteredData.map(item => item.labNumber);

    this.pendingOrdersService.reUploadOrders(allLabs).subscribe({
      next: (res:any[]) => {
        console.log("Resend All Response:", res);
        alert("All items resent successfully!");
      },
      error: err => {
        console.error("Error:", err);
        alert("Failed to resend all items.");
      }
    });
  }

  selectAllOnPage() {
    this.filteredData.forEach(item => {
      this.selected[item.labNumber] = true;
    });
  }


  resendSelected() {
    const selectedLabs = this.filteredData
      .filter(item => this.selected[item.labNumber])
      .map(item => item.labNumber);

    if (selectedLabs.length === 0) {
      alert("Please select at least one item.");
      return;
    }

    this.pendingOrdersService.reUploadOrders(selectedLabs).subscribe({
      next: (res:any[]) => {
        console.log("Response:", res);
        alert("Selected items resent successfully!");
      },
      error: err => {
        console.error("Error:", err);
        alert("Failed to resend selected items.");
      }
    });
  }


  updateSelectionState() {}

  get anySelected(): boolean {
    return this.filteredData.some(item => item.labNumber != null && this.selected[item.labNumber]);
  }
}
