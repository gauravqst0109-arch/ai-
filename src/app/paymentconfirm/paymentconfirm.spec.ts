import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Paymentconfirm } from './paymentconfirm';

describe('Paymentconfirm', () => {
  let component: Paymentconfirm;
  let fixture: ComponentFixture<Paymentconfirm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Paymentconfirm]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Paymentconfirm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
