import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Signupotp } from './signupotp';

describe('Signupotp', () => {
  let component: Signupotp;
  let fixture: ComponentFixture<Signupotp>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Signupotp]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Signupotp);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
