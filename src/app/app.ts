import { Component, signal } from '@angular/core';
import { Router, RouterOutlet, NavigationEnd, ActivatedRoute } from '@angular/router';
import { filter } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';

import { Sidenav } from './components/sidenav/sidenav';
import { Topnav } from './components/topnav/topnav';
import { LicenseService } from './services/license.service';
import { LicenseStatus } from './components/license-status/license-status';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Sidenav, Topnav, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  showLayout = signal(true);
  private expiredDialogOpened = false;
  private redirectedToLicense = false;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private licenseService: LicenseService,
    private dialog: MatDialog
  ) {

   
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => {
        let route = this.activatedRoute;
        while (route.firstChild) {
          route = route.firstChild;
        }
        this.showLayout.set(!route.snapshot.data?.['fullScreen']);
      });

    this.licenseService.days$.subscribe(days => {

      
      if (days === undefined) return;

      if (days === null) {
        this.expiredDialogOpened = false; 
        this.router.navigateByUrl('/license-creation');
        return;
      }

      
      if (days > 0) {
        this.expiredDialogOpened = false;
        return;
      }

    
      if (days <= 0 && !this.expiredDialogOpened) {
        this.expiredDialogOpened = true;
        this.dialog.open(LicenseStatus, {
          width: '420px',
          disableClose: true,
          data: { days }
        });
      }
    });

  }
}
