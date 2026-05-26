import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FinalUserExam } from './final-user-exam';

describe('FinalUserExam', () => {
  let component: FinalUserExam;
  let fixture: ComponentFixture<FinalUserExam>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FinalUserExam]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FinalUserExam);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
