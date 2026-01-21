import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, of, switchMap } from 'rxjs';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { VehiclesDataService } from '../../data-access/vehicles-data.service';
import { LoaderService } from '../../../../shared/services/loader-service';
import { RetryService } from '../../../../shared/services/retry-service';
import { VehicleList } from '../../ui/vehicle-list/vehicle-list';
import { ToasterService } from '../../../../shared/services/toaster-service';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [VehicleList, ReactiveFormsModule, MatAutocompleteModule, MatFormFieldModule, MatInputModule],
  templateUrl: './search.html',
  styleUrl: './search.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Search {
  private vehiclesDataService = inject(VehiclesDataService);
  private toasterService = inject(ToasterService);
  public loaderService = inject(LoaderService);
  public retryService = inject(RetryService);

  searchControl = new FormControl<string>('', { nonNullable: true });
  selectedMake = signal<string | undefined>(undefined);
  searchTerm = toSignal(
    this.searchControl.valueChanges.pipe(debounceTime(300), distinctUntilChanged()),
    { initialValue: '' }
  );

  manufacturers = toSignal(
    this.vehiclesDataService.getManufacturers().pipe(
      catchError(() => {
        this.toasterService.showErrorToast('Failed to load manufacturers.');
        return of([]);
      })
    ),
    { initialValue: [] }
  );

  filteredManufacturers = computed(() => {
    const term = this.searchTerm().toLowerCase();
    const allMakes = this.manufacturers();
    if (!term) return allMakes;
    return allMakes.filter(make => make.name.toLowerCase().includes(term));
  });


  vehicles = toSignal(
    toObservable(this.selectedMake).pipe(
      switchMap(makeName => {
        const filter = makeName ? { makeName } : {};
        return this.vehiclesDataService.findVehicles(filter).pipe(
          catchError(() => {
            this.toasterService.showErrorToast('Failed to load vehicles.');
            return of([]);
          })
        );
      })
    ),
    { initialValue: [] }
  );

  onEnterKey() {
    const typedValue = this.searchControl.value?.trim();
    if (!typedValue) return;
    this.selectedMake.set(typedValue);
  }

  onMakeSelected(makeName: string) {
    this.selectedMake.set(makeName);
  }

  onInputChange() {
    if (!this.searchControl.value) {
      this.selectedMake.set(undefined);
    }
  }

  retry() {
    this.retryService.retry();
  }
}
