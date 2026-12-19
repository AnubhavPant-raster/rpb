import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { importProvidersFrom, APP_INITIALIZER } from '@angular/core';

import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { HttpClient } from '@angular/common/http';

import { App } from './app/app';
import { routes } from './app/app.routes';
import { LicenseService } from './app/services/license.service';

/* -----------------------------
 * ngx-translate loader
 * ----------------------------- */
export function httpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http);
}
export function licenseInitializer(licenseService: LicenseService) {
  return () => licenseService.checkLicenseAvailability();
}


bootstrapApplication(App, {
  providers: [
    provideRouter(routes),
    provideHttpClient(),


    importProvidersFrom(
      TranslateModule.forRoot({
        loader: {
          provide: TranslateLoader,
          useFactory: httpLoaderFactory,
          deps: [HttpClient]
        }
      })
    ),

    
    {
      provide: APP_INITIALIZER,
      useFactory: licenseInitializer,
      deps: [LicenseService],
      multi: true
    }
  ]
});
