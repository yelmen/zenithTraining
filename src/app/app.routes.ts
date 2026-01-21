import { Routes } from '@angular/router';
import { APP_ROUTES } from './app-routes.const';



export const routes: Routes = [
  {
    path: '',
    redirectTo: APP_ROUTES.VEHICLES.ROOT,
    pathMatch: 'full',
  },
  {
    path: APP_ROUTES.VEHICLES.ROOT,
    loadChildren: () =>
      import('./domain/vehicles/features/vehicles.routes').then((m) => m.vehiclesRoutes),
  },
];

