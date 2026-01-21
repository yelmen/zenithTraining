import { ChangeDetectionStrategy, Component, inject, input, OnInit, output } from '@angular/core';
import { Vehicle } from '../../data-access/types/vehicle';
import { VehicleCard } from '../vehicle-card/vehicle-card';
import { Router } from '@angular/router';
import { APP_ROUTES } from '../../../../app-routes.const';

@Component({
  selector: 'app-vehicle-list',
  imports: [VehicleCard],
  templateUrl: './vehicle-list.html',
  standalone: true,
  styleUrl: './vehicle-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehicleList {
  vehicles = input.required<Vehicle[]>();
  private router = inject(Router);

  goToVehicleDetails(vehicleId: number) {
    this.router.navigate([
      APP_ROUTES.VEHICLES.ROOT,
      APP_ROUTES.VEHICLES.DETAILS,
      vehicleId
    ]);
  }
}
