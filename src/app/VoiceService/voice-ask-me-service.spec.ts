import { TestBed } from '@angular/core/testing';

import { VoiceAskMeService } from './voice-ask-me-service';

describe('VoiceAskMeService', () => {
  let service: VoiceAskMeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(VoiceAskMeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
