import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LicenseStatus } from './license-status';

describe('LicenseStatus', () => {
  let component: LicenseStatus;
  let fixture: ComponentFixture<LicenseStatus>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LicenseStatus]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LicenseStatus);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
