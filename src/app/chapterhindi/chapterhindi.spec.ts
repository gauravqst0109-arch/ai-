import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Chapterhindi } from './chapterhindi';

describe('Chapterhindi', () => {
  let component: Chapterhindi;
  let fixture: ComponentFixture<Chapterhindi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Chapterhindi]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Chapterhindi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
