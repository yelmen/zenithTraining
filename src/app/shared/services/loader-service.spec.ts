import { TestBed } from '@angular/core/testing';
import { LoaderService } from './loader-service';

describe('LoaderService', () => {
  let service: LoaderService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LoaderService]
    });
    service = TestBed.inject(LoaderService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have initial loading state as false', () => {
    expect(service.loading()).toBeFalsy();
  });

  it('should set loading to true when start() is called', () => {
    service.start();
    expect(service.loading()).toBeTruthy();
  });

  it('should set loading to false when stop() is called', () => {
    service.start();
    expect(service.loading()).toBeTruthy();

    service.stop();
    expect(service.loading()).toBeFalsy();
  });
});
