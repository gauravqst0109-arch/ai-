import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Chapterplay } from './chapterplay';

describe('Chapterplay', () => {
  let component: Chapterplay;
  let fixture: ComponentFixture<Chapterplay>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Chapterplay]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Chapterplay);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
