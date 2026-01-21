import { HttpRequest, HttpHandlerFn, HttpResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { of, Subject } from 'rxjs'; // Subject ekledik
import { beforeEach, describe, expect, it, vi, afterEach } from 'vitest';
import { devSimulationInterceptor } from './dev-simulation.interceptor';
import { LoaderService } from '../../shared/services/loader-service';
import { RetryService } from '../../shared/services/retry-service';
import { signal } from '@angular/core';

describe('devSimulationInterceptor', () => {
  let mockRequest: HttpRequest<unknown>;
  let mockNext: HttpHandlerFn;
  let mockResponse: HttpResponse<unknown>;

  let loaderServiceMock: { loading: any, start: any, stop: any };
  let retryServiceMock: { allowErrorRetry: any, retryTrigger$: Subject<number> };

  beforeEach(() => {
    mockRequest = new HttpRequest('GET', '/api/test');
    mockResponse = new HttpResponse({ status: 200, body: { data: 'test' } });
    mockNext = vi.fn(() => of(mockResponse));

    loaderServiceMock = {
      loading: signal(false),
      start: vi.fn(),
      stop: vi.fn()
    };

    retryServiceMock = {
      allowErrorRetry: { set: vi.fn() },
      retryTrigger$: new Subject<number>()
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: LoaderService, useValue: loaderServiceMock },
        { provide: RetryService, useValue: retryServiceMock }
      ]
    });

    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should add a 2-second delay to the RESPONSE (request executes immediately)', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);

    const result$ = TestBed.runInInjectionContext(() =>
      devSimulationInterceptor(mockRequest, mockNext)
    );

    const responseSpy = vi.fn();
    const subscription = result$.subscribe(responseSpy);
    expect(mockNext).toHaveBeenCalled();
    vi.advanceTimersByTime(1999);
    expect(responseSpy).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(responseSpy).toHaveBeenCalledWith(mockResponse);

    subscription.unsubscribe();
  });

  it('should pass through successful responses', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);

    const result$ = TestBed.runInInjectionContext(() =>
      devSimulationInterceptor(mockRequest, mockNext)
    );

    let resultResponse;
    result$.subscribe(res => resultResponse = res);

    vi.advanceTimersByTime(2000);

    expect(resultResponse).toBe(mockResponse);
  });

  it('should catch error and ENABLE RETRY MODE when random value is below 0.1', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.05);

    const result$ = TestBed.runInInjectionContext(() =>
      devSimulationInterceptor(mockRequest, mockNext)
    );

    const sub = result$.subscribe({
      next: () => { throw new Error('Success olmamalıydı'); },
      error: () => { throw new Error('Direkt hata fırlatmamalıydı, retry beklemeliydi'); }
    });

    vi.advanceTimersByTime(2000);

    expect(loaderServiceMock.stop).toHaveBeenCalled();
    expect(retryServiceMock.allowErrorRetry.set).toHaveBeenCalledWith(true);

    sub.unsubscribe();
  });

  it('should call next handler with the original request', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);

    const result$ = TestBed.runInInjectionContext(() =>
      devSimulationInterceptor(mockRequest, mockNext)
    );

    result$.subscribe();
    vi.advanceTimersByTime(2000);

    expect(mockNext).toHaveBeenCalledWith(mockRequest);
  });

  it('should handle POST requests', () => {
    const postRequest = new HttpRequest('POST', '/api/test', { data: 'test' });
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const postNext = vi.fn(() => of(mockResponse));

    const result$ = TestBed.runInInjectionContext(() =>
      devSimulationInterceptor(postRequest, postNext)
    );

    result$.subscribe(res => {
      expect(res).toBe(mockResponse);
    });
    vi.advanceTimersByTime(2000);

    expect(postNext).toHaveBeenCalledWith(postRequest);
  });

  it('should work with different response status codes', () => {
    const customResponse = new HttpResponse({
      status: 201,
      body: { id: 123, name: 'Test' },
    });
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    mockNext = vi.fn(() => of(customResponse));

    const result$ = TestBed.runInInjectionContext(() =>
      devSimulationInterceptor(mockRequest, mockNext)
    );

    let currentRes: any;
    result$.subscribe(res => currentRes = res);

    vi.advanceTimersByTime(2000);

    expect(currentRes.status).toBe(201);
  });

  it('should consistently ENABLE RETRY MODE when random is at boundary (0.09)', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.09);

    const result$ = TestBed.runInInjectionContext(() =>
      devSimulationInterceptor(mockRequest, mockNext)
    );

    const sub = result$.subscribe();

    vi.advanceTimersByTime(2000);

    expect(retryServiceMock.allowErrorRetry.set).toHaveBeenCalledWith(true);

    sub.unsubscribe();
  });

  it('should consistently return success when random is at boundary (0.1)', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.1);

    const result$ = TestBed.runInInjectionContext(() =>
      devSimulationInterceptor(mockRequest, mockNext)
    );

    let resultResponse;
    result$.subscribe(res => resultResponse = res);

    vi.advanceTimersByTime(2000);

    expect(resultResponse).toBe(mockResponse);
  });
});
