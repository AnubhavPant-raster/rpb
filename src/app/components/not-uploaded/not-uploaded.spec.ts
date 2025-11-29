import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotUploaded } from './not-uploaded';

describe('NotUploaded', () => {
  let component: NotUploaded;
  let fixture: ComponentFixture<NotUploaded>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotUploaded]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NotUploaded);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
