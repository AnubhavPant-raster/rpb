import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogActions, MatDialogContent, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-license-status',
  standalone: true,
  imports: [
    MatDialogContent,
    MatDialogActions,
    MatIconModule,
    CommonModule
  ],
  templateUrl: './license-status.html',
  styleUrl: './license-status.scss',
})
export class LicenseStatus {
  message!: string;
  statusLabel!: string;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { days: number },
    private dialogRef: MatDialogRef<LicenseStatus>
  ) {
    const days = data.days;

    if (days > 30) {
      this.statusLabel = 'Active';
      this.message = 'License is Active.';
    } else if (days > 0) {
      this.statusLabel = 'Expiring Soon';
      this.message = `License will expire in ${days} day(s).`;
    } else {
      this.statusLabel = 'Expired';
      this.message = 'License has expired!';
    }
  }

  close(): void {
    localStorage.setItem('licensePopupAcknowledged', 'true');
    this.dialogRef.close();
  }
}
