import { Routes } from '@angular/router';
import { Uploaded } from './components/uploaded/uploaded';
import { NotUploaded } from './components/not-uploaded/not-uploaded';
import { LicenseCreation } from './components/license-creation/license-creation';
import { licenseGuard } from './guard/license.guard';
import { License } from './components/license/license';

export const routes: Routes = [

  {
    path: 'license-creation',
    component: LicenseCreation,
    data: { fullScreen: true }
  },

  {
    path: '',
    children: [
      { path: 'uploaded', component: Uploaded },
      { path: 'not-uploaded', component: NotUploaded },
      { path: '', redirectTo: 'uploaded', pathMatch: 'full' }
    ]
  }
];
