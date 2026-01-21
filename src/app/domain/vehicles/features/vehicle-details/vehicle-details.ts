import { ChangeDetectionStrategy, Component, inject, input, numberAttribute } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap, tap } from 'rxjs';
import { VehiclesDataService } from '../../data-access/vehicles-data.service';
import { VehicleCard } from '../../ui/vehicle-card/vehicle-card';
import { LoaderService } from '../../../../shared/services/loader-service';
import { RetryService } from '../../../../shared/services/retry-service';
import { ToasterService } from '../../../../shared/services/toaster-service';

@Component({
  selector: 'app-vehicle-details',
  imports: [VehicleCard],
  standalone: true,
  templateUrl: './vehicle-details.html',
  styleUrl: './vehicle-details.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehicleDetails {
  private vehicleDataService = inject(VehiclesDataService);
  private toasterService = inject(ToasterService);
  public loaderService = inject(LoaderService);
  public retryService = inject(RetryService);
  id = input.required({ transform: numberAttribute });

  vehicle = toSignal(
    toObservable(this.id).pipe(
      switchMap((id) => this.getVehicleStream(id))
    )
  );

  private getVehicleStream(id: number) {
    if (!id) {
       this.toasterService.showErrorToast('Vehicle id not provided.');
       return [];
    }

    return this.vehicleDataService.getVehicleById(id).pipe(
      tap(data => {
        if (!data) this.toasterService.showErrorToast('Vehicle not found.');
      })
    );
  }

  onRetry(): void {
    this.retryService.retry();
  }
}
