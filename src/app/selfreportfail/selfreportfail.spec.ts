import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Selfreportfail } from './selfreportfail';

describe('Selfreportfail', () => {
  let component: Selfreportfail;
  let fixture: ComponentFixture<Selfreportfail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Selfreportfail]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Selfreportfail);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
