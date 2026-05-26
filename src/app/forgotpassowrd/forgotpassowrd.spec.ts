import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Forgotpassowrd } from './forgotpassowrd';

describe('Forgotpassowrd', () => {
  let component: Forgotpassowrd;
  let fixture: ComponentFixture<Forgotpassowrd>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Forgotpassowrd]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Forgotpassowrd);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
