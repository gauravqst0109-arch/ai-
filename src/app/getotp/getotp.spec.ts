import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Getotp } from './getotp';

describe('Getotp', () => {
  let component: Getotp;
  let fixture: ComponentFixture<Getotp>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Getotp]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Getotp);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
