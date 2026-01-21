import { TestBed } from '@angular/core/testing';
import { RetryService } from './retry-service';

describe('RetryService', () => {
  let service: RetryService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [RetryService]
    });
    service = TestBed.inject(RetryService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have correct initial values', () => {
    expect(service.allowErrorRetry()).toBeFalsy();
    expect(service.retryTrigger()).toBe(0);
  });

  it('should update signals correctly when retry() is called', () => {
    service.allowErrorRetry.set(true);
    expect(service.retryTrigger()).toBe(0);
    service.retry();
    expect(service.allowErrorRetry()).toBeFalsy();
    expect(service.retryTrigger()).toBe(1);
  });

  it('should increment trigger value on consecutive retries', () => {
    service.retry();
    service.retry();
    service.retry();

    expect(service.retryTrigger()).toBe(3);
  });
});
