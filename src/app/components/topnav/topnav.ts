import {
  Component,
  ViewChild,
  AfterViewInit
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { MatMenuTrigger } from '@angular/material/menu';
import { Observable } from 'rxjs';

import { LayoutService } from '../../services/layout.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { UserProfileViewComponent } from '../user-profile-view-component/user-profile-view-component';
import { License } from '../license/license';
import { SharedModule } from '../../shared.module';
import { MatDialog } from '@angular/material/dialog';
import { ThemeService } from '../../services/theme.service';
import { LicenseService } from '../../services/license.service';

@Component({
  selector: 'app-topnav',
  standalone: true,
  imports: [
    SharedModule,
    TranslateModule,
    CommonModule
  ],
  templateUrl: './topnav.html',
  styleUrl: './topnav.css',
})
export class Topnav implements AfterViewInit {

  @ViewChild(MatMenuTrigger) menuTrigger!: MatMenuTrigger;

  public layoutConf: any;
  public hexaValue!: string;

  public languageList = [
    { key: 'tamil', value: 'Tamil' },
    { key: 'en', value: 'English' }
  ];

  public isFullScreen = false;
  public isDarkTheme = false;
  public docElement!: HTMLElement;

  
  public licenseDays$!: Observable<number | null | undefined>; // stream
  public licenseDays: number | null | undefined;               // value


  constructor(
    private layout: LayoutService,
    public themeService: ThemeService,
    private dialog: MatDialog,
    public translateService: TranslateService,
    private licenseService: LicenseService,
  ) {
    

    this.licenseDays$ = this.licenseService.days$;

    this.licenseService.days$.subscribe(v => {
    console.log('[TOPNAV RECEIVED]', v);
    this.licenseDays=v;
  });
  }

  ngAfterViewInit(): void {
    this.layoutConf = this.layout.layoutConf;
    this.docElement = document.documentElement;
  }

  selectLanguage(language: string): void {
    this.translateService.use(language);
  }

  toggleSidenav(): void {
    if (this.layoutConf.sidebarStyle === 'closed') {
      this.layout.publishLayoutChange({ sidebarStyle: 'full' });
    } else {
      this.layout.publishLayoutChange({ sidebarStyle: 'closed' });
    }
  }

  toggleCollapse(): void {
    if (this.layoutConf.sidebarStyle === 'compact') {
      this.layout.publishLayoutChange(
        { sidebarStyle: 'full' },
        { transitionClass: true }
      );
    } else {
      this.layout.publishLayoutChange(
        { sidebarStyle: 'compact' },
        { transitionClass: true }
      );
    }
  }

  colorPickerChange(hexaValue: string): void {
    if (hexaValue) {
      this.themeService.updateThemeForUser(hexaValue);
    }
  }

  openUserProfilePopup(): void {
    this.dialog.open(UserProfileViewComponent, {
      panelClass: 'user-profile-view-dialog',
      backdropClass: 'apply-back-drop'
    });
  }

  openLicenseUpdate(): void {
    this.dialog.open(License, {
      panelClass: 'user-profile-view-dialog',
      backdropClass: 'apply-back-drop'
    });
  }

  toggleFullScreen(): void {
    if (!this.isFullScreen) {
      this.docElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
    this.isFullScreen = !this.isFullScreen;
  }

  toggleTheme(): void {
    this.themeService.applyDarkOrLightTheme(this.isDarkTheme);
    this.isDarkTheme = !this.isDarkTheme;
  }

  // get licenseText(): string {
  //   if (this.licenseDays == null) return 'Expired';
  //   if (this.licenseDays > 30) return 'Active';
  //   if (this.licenseDays > 0) return `${this.licenseDays} days left`;
  //   return '';
  // }

  get licenseStatus(): 'active' | 'warning' | 'expired' | 'hidden' {
    if (this.licenseDays === undefined) return 'hidden';
    if (this.licenseDays === null) return 'expired';
    if (this.licenseDays > 30) return 'active';
    if (this.licenseDays > 0) return 'warning';
    return 'expired';
  }


  get licenseText(): string {
    if (this.licenseDays === undefined) return '';
    if (this.licenseDays === null) return 'Expired';
    if (this.licenseDays > 30) return 'Active';
    if (this.licenseDays > 0) return `${this.licenseDays} days left`;
    return 'Expired';
  }



}
