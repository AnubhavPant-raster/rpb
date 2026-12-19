import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { RouterModule } from '@angular/router';
import { License } from '../license/license';

@Component({
  selector: 'app-sidenav',
  imports: [RouterModule],
  templateUrl: './sidenav.html',
  styleUrl: './sidenav.css',
})
export class Sidenav {
  private licenseDialogOpen = false;

  constructor(private dialog:MatDialog){}

  openLicenseDialog(): void {
  if (this.licenseDialogOpen) return;

  const dialogRef = this.dialog.open(License, {
    panelClass: 'license-dialog-panel',
    backdropClass: 'license-dialog-backdrop',
    autoFocus: false,
    restoreFocus: false,
    disableClose: false
  });

  this.licenseDialogOpen = true;

  dialogRef.afterClosed().subscribe(() => {
    this.licenseDialogOpen = false;
  });
}


}
