import { HttpInterceptorFn } from '@angular/common/http';
import { delay, of, mergeMap, throwError, tap, skip, take, retry, finalize } from 'rxjs';
import { LoaderService } from '../../shared/services/loader-service';
import { inject } from '@angular/core';
import { RetryService } from '../../shared/services/retry-service';

/**
 * Development interceptor that simulates:
 * - Network delay (2 seconds)
 * - Random errors (10% chance)
 *
 * To disable, remove from app.config.ts providers
 */
export const devSimulationInterceptor: HttpInterceptorFn = (req, next) => {
  const loadingService = inject(LoaderService);
  const retryService = inject(RetryService);
  loadingService.start();
  retryService.allowErrorRetry.set(false);

  return next(req).pipe(
    delay(2000),
    mergeMap((response) => {
      if (Math.random() < 0.1) {
        return throwError(() => ({
          status: 500,
          statusText: 'Internal Server Error',
          error: { message: 'Simulated random error for development' },
        }));
      }
      return of(response);
    }),

    retry({
      delay: (error) => {
        loadingService.stop();
        retryService.allowErrorRetry.set(true);
        return retryService.retryTrigger$.pipe(
          skip(1),
          take(1),
          tap(() => {
            retryService.allowErrorRetry.set(false);
            loadingService.start();
          })
        );
      }
    }),

    finalize(() => {
      loadingService.stop();
    })
  );
};
