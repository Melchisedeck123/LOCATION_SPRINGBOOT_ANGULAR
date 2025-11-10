import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RentalsAdmin } from './rentals-admin';

describe('RentalsAdmin', () => {
  let component: RentalsAdmin;
  let fixture: ComponentFixture<RentalsAdmin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RentalsAdmin]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RentalsAdmin);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
