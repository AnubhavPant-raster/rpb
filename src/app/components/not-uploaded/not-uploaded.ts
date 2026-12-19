import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { OrdersService } from '../../services/pending-orders';
import { LicenseService } from '../../services/license.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-not-uploaded',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './not-uploaded.html',
  styleUrl: './not-uploaded.css',
})
export class NotUploaded implements OnInit,OnDestroy {

  startDate = '';
  endDate = '';

  page = 0;
  size = 50;
  totalPages = 0;

  enableTestSearch = false;
  testSearch = '';

  allTests: string[] = [];
  filteredTests: string[] = [];

  originalData: any[] = [];
  filteredData: any[] = [];
  public licenseExpired = false;
  private licenseSub?: Subscription;



  selected: { [key: string]: boolean } = {};

  constructor(private pendingOrdersService: OrdersService,private licenseService:LicenseService) {}

  ngOnInit() {
    this.loadAllPendingOrders();
    this.licenseService.days$.subscribe(days => {    
      if (days === undefined) {
        this.licenseExpired = false;
        return;
      }
      this.licenseExpired = days === null || days <= 0;
    });

  }

  
  loadAllPendingOrders() {
    this.pendingOrdersService.getPendingOrders().subscribe({
      next: (data: any) => {

        const content = Array.isArray(data) ? data : (data.content ?? []);

        this.originalData = content;
        this.filteredData = [...content];

        this.totalPages = Array.isArray(data) ? 1 : (data.totalPages ?? 1);

        this.initializeSelection();
      },
      error: err => console.error("Error loading pending orders:", err)
    });
  }

  
  searchPendingOrders(targetPage: number = 0) {

    if (!this.startDate || !this.endDate) {
      alert("Please select both From Date and To Date.");
      return;
    }

    
    this.page = targetPage;

    
    if (!this.enableTestSearch) {

      this.pendingOrdersService
        .searchPendingOrdersByDate(this.startDate, this.endDate, this.page, this.size)
        .subscribe({
          next: (data: any) => {

            this.filteredData = Array.isArray(data.content)
              ? data.content
              : (Array.isArray(data) ? data : []);

            this.totalPages = data.totalPages ?? 1;
            this.initializeSelection();
          },
          error: err => console.error("Error (normal search):", err)
        });

      return; 
    }

    
    if (this.testSearch.trim().length === 0) {
      alert("Enter a test name first.");
      return;
    }

    this.pendingOrdersService
      .searchPendingOrdersWithTest(
        this.startDate,
        this.endDate,
        this.testSearch.trim(),
        this.page,
        this.size
      )
      .subscribe({
        next: (data: any) => {

          this.filteredData = Array.isArray(data.content)
            ? data.content
            : (Array.isArray(data) ? data : []);

          this.totalPages = data.totalPages ?? 1;

          this.initializeSelection();
        },
        error: err => console.error("Error (test search):", err)
      });
  }

  
  onTestSearchToggle() {

    if (!this.enableTestSearch) {
      
      this.testSearch = "";
      this.filteredTests = [];
      return;
    }

    
    this.pendingOrdersService.getTestList(this.startDate, this.endDate).subscribe({
      next: (res: any) => {
        this.allTests = Array.isArray(res) ? res : [];
        this.filteredTests = [...this.allTests];
      },
      error: err => console.error("Error loading test list:", err)
    });
  }

  
  filterTestSuggestions() {
    const term = this.testSearch.toLowerCase().trim();

    this.filteredTests = this.allTests.filter(t =>
      t.toLowerCase().includes(term)
    );
  }

  selectTest(test: string) {
    this.testSearch = test;
    this.filteredTests = [];
  }

  
  initializeSelection() {
    this.selected = {};
    this.filteredData.forEach(item => {
      if (item.labNumber != null) {
        this.selected[item.labNumber] = false;
      }
    });
  }

  resetSelections() {
    this.selected = {};
  }

  
  selectAllOnPage() {
    this.filteredData.forEach(item => {
      this.selected[item.labNumber] = true;
    });
  }

  resendSelected() {

    if (this.enableTestSearch) return; 

    const selectedLabs = this.filteredData
      .filter(item => this.selected[item.labNumber])
      .map(item => item.labNumber);

    if (selectedLabs.length === 0) {
      alert("Please select at least one record.");
      return;
    }

    this.pendingOrdersService.reUploadOrders(selectedLabs).subscribe({
      next: res => {
        console.log("Resend selected:", res);
        alert("Selected items resent successfully!");
      },
      error: err => console.error("Resend error:", err)
    });
  }

  
  resendSelectedTests() {

    if (!this.enableTestSearch || !this.testSearch.trim()) {
      alert("Enable test search and enter a test name.");
      return;
    }

    const selectedLabs = this.filteredData
      .filter(item => this.selected[item.labNumber])
      .map(item => item.labNumber);

    const params = {
      fromDate: this.startDate,
      toDate: this.endDate,
      testName: this.testSearch.trim()
    };

    this.pendingOrdersService.reUploadByTest(selectedLabs, params).subscribe({
      next: res => {
        console.log("Resend selected tests:", res);
        alert("Selected test data resent successfully!");
      },
      error: err => console.error("Test resend error:", err)
    });
  }

  updateSelectionState() {}


  get anySelected(): boolean {
    return this.filteredData.some(item => this.selected[item.labNumber]);
  }

  ngOnDestroy(): void {
    this.licenseSub?.unsubscribe();
  }

}
