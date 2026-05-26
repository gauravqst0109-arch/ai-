import { TestBed } from '@angular/core/testing';

import { Videoprogress } from './videoprogress';

describe('Videoprogress', () => {
  let service: Videoprogress;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Videoprogress);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
