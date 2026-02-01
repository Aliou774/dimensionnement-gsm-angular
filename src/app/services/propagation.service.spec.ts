import { TestBed } from '@angular/core/testing';

import { PropagationService } from './propagation.service';

describe('PropagationService', () => {
  let service: PropagationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PropagationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
