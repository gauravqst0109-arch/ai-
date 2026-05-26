import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Pass } from './pass';

describe('Pass', () => {
  let component: Pass;
  let fixture: ComponentFixture<Pass>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Pass]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Pass);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
