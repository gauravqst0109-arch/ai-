import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Selfassessmentreport } from './selfassessmentreport';

describe('Selfassessmentreport', () => {
  let component: Selfassessmentreport;
  let fixture: ComponentFixture<Selfassessmentreport>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Selfassessmentreport]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Selfassessmentreport);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
