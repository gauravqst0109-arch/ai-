import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Passwordsuccesfully } from './passwordsuccesfully';

describe('Passwordsuccesfully', () => {
  let component: Passwordsuccesfully;
  let fixture: ComponentFixture<Passwordsuccesfully>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Passwordsuccesfully]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Passwordsuccesfully);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
