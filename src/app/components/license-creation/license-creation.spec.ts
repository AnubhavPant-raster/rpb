import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LicenseCreation } from './license-creation';

describe('LicenseCreation', () => {
  let component: LicenseCreation;
  let fixture: ComponentFixture<LicenseCreation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LicenseCreation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LicenseCreation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
