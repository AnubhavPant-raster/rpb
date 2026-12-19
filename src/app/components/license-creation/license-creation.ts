import { Component } from '@angular/core';
import { environment } from '../../../environments/environment';
import { FormControl } from '@angular/forms';
import { HttpCoreApiService } from '../../services/http-core-api.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { showErrorMessage } from '../../utils/raster-utils';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { LicenseService } from '../../services/license.service';

@Component({
  selector: 'app-license-creation',
  imports: [MatIconModule,MatCardModule,CommonModule],
  standalone:true,
  templateUrl: './license-creation.html',
  styleUrl: './license-creation.scss',
})
export class LicenseCreation {
  private mlkDownloadUrl = environment.baseUrl + 'download';
  private mrkUploadUrl = environment.baseUrl + 'upload';
  public LicenseFileControl = new FormControl();
  constructor(
    private coreApiService: HttpCoreApiService,
    private matSnackBar: MatSnackBar,
    private router:Router,
  private licenseService:LicenseService) {

  }

  ngOnDestroy(): void {

  }

  public licenseFile!: any;


  onFileChange(event: any): void {
    this.licenseFile = event.target.files[0];
    const allowedExtensions = ['dat'];
    const fileExtension = this.licenseFile.name.split('.').pop()?.toLowerCase();

    if (fileExtension && allowedExtensions.includes(fileExtension)) {
      // Display image preview
      const reader = new FileReader();
      reader.readAsDataURL(this.licenseFile);
    }
  }


  public clearImageField() {
    this.licenseFile = null
    this.LicenseFileControl.setValue(null);
    this.LicenseFileControl.updateValueAndValidity();
    const fileInput = document.getElementById('file') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }

  }

  public downloadMlkFile() {

    this.coreApiService.getBlobResponse(
      this.mlkDownloadUrl,
      (response) => {

        console.log("RAW RESPONSE:", response);
        console.log("HEADERS:", response.headers);
        console.log("CD:", response.headers?.get('Content-Disposition'));


        const blob = response.body!;
        const cd = response.headers.get('Content-Disposition');
        const fileName = this.getFileNameFromContentDisposition(cd);

        const url = window.URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();

        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      },
      (error) => {
        showErrorMessage(this.matSnackBar, error);
      }
    );
  }


  private getFileNameFromContentDisposition(cd: string | null): string {
    if (!cd) return 'Lis_LK.dat';

    const match = cd.match(/filename\*?=(?:UTF-8''|")?([^\";\n]+)/i);

    return match && match[1] ? match[1].replace(/"/g, '') : 'Lis_LK.dat';
  }


  public updateLicense() {
    if (!this.licenseFile) {
      console.error('No file selected.');
      return;
    }

    this.coreApiService.saveAsFormDataPlain(
      this.mrkUploadUrl,
      this.licenseFile,
      async (response) => {
        console.log('UPLOAD RESPONSE =', response);

        this.matSnackBar.open('License Updated Successfully!', 'OK', {
          duration: 3000,
        });

        
        await this.licenseService.refreshLicense();

        this.router.navigate(['/uploaded']);
      },
      (error) => {
        showErrorMessage(this.matSnackBar, error);
      }
    );
  }



}
