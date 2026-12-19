import { Injectable } from '@angular/core';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LicenseService {

  private readonly daysSubject =
    new BehaviorSubject<number | null | undefined>(undefined);

  readonly days$ = this.daysSubject.asObservable();

  constructor(private http: HttpClient) {}


  async initializeLicense(): Promise<void> {
    await this.checkLicenseAvailability();
  }


  async refreshLicense(): Promise<void> {
    await this.checkLicenseAvailability();
  }

  async checkLicenseAvailability(): Promise<void> {
    try {
      const availability = await firstValueFrom(
        this.http.get<any>(`${environment.baseUrl}islicenseAvailable`)
      );

      const isAvailable =
        availability?.licenseAvailable === true ||
        availability?.licenseAvailable === 'true';

      console.log('[SERVICE] isAvailable =',isAvailable);
      

      if (!isAvailable) {
        console.log('[SERVICE] NO LIcense->null');
        
        this.daysSubject.next(null);
        return;
      }

      const days = await firstValueFrom(
        this.http.get<number>(`${environment.baseUrl}license-status`)
      );
      console.log('[SERVICE] LICENSE DAYS =', days);

      this.daysSubject.next(days);

    } catch (err) {
      console.error('License load failed', err);
      this.daysSubject.next(undefined);
    }
  }
}
