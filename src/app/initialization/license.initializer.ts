import { LicenseService } from "../services/license.service";


export function licenseInitializer(
  licenseService: LicenseService
) {
  return () => licenseService.checkLicenseAvailability();
}
