import { inject } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';
import { LicenseService } from '../services/license.service';
import { map } from 'rxjs';

export const licenseGuard: CanActivateChildFn = () => {
  const licenseService = inject(LicenseService);
  const router = inject(Router);

  return licenseService.days$.pipe(
    map(days => {
      // still loading
      if (days === undefined) {
        return false;
      }

      // no license at all
      if (days === null) {
        router.navigateByUrl('/license-creation');
        return false;
      }

      // expired (0) OR active (>0) → allow
      return true;
    })
  );
};
