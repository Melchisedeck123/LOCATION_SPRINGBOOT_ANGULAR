import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EquipmentsAdmin } from './equipments-admin';

describe('EquipmentsAdmin', () => {
  let component: EquipmentsAdmin;
  let fixture: ComponentFixture<EquipmentsAdmin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EquipmentsAdmin]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EquipmentsAdmin);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
