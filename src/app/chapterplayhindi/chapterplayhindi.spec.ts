import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Chapterplayhindi } from './chapterplayhindi';

describe('Chapterplayhindi', () => {
  let component: Chapterplayhindi;
  let fixture: ComponentFixture<Chapterplayhindi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Chapterplayhindi]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Chapterplayhindi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
