import { Injectable, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';

@Injectable({ providedIn: 'root' })
export class RetryService {
  allowErrorRetry = signal(false);
  retryTrigger = signal(0);
  retryTrigger$ = toObservable(this.retryTrigger);

  retry() {
    this.allowErrorRetry.set(false);
    this.retryTrigger.update(v => v + 1);
  }
}
