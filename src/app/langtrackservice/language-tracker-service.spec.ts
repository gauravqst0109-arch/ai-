import { TestBed } from '@angular/core/testing';

import { LanguageTrackerService } from './language-tracker-service';

describe('LanguageTrackerService', () => {
  let service: LanguageTrackerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LanguageTrackerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
