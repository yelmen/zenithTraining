import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VehicleDetails } from './vehicle-details';
import { VehiclesDataService } from '../../data-access/vehicles-data.service';
import { LoaderService } from '../../../../shared/services/loader-service';
import { RetryService } from '../../../../shared/services/retry-service';
import { ToasterService } from '../../../../shared/services/toaster-service';
import { signal, WritableSignal } from '@angular/core';
import { of } from 'rxjs';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { By } from '@angular/platform-browser';

const MOCK_VEHICLE = { id: 1, make: 'Tesla', model: 'Model Y', year: 2024, price: 50000 };

describe('VehicleDetails', () => {
  let component: VehicleDetails;
  let fixture: ComponentFixture<VehicleDetails>;

  let loaderServiceMock: { loading: WritableSignal<boolean>, start: any, stop: any };
  let retryServiceMock: { allowErrorRetry: WritableSignal<boolean>, retry: any };
  let vehiclesDataServiceMock: { getVehicleById: any };
  let toasterServiceMock: { showErrorToast: any };

  beforeEach(async () => {
    loaderServiceMock = {
      loading: signal(false),
      start: vi.fn(),
      stop: vi.fn()
    };

    retryServiceMock = {
      allowErrorRetry: signal(false),
      retry: vi.fn()
    };

    vehiclesDataServiceMock = {
      getVehicleById: vi.fn().mockReturnValue(of(MOCK_VEHICLE))
    };

    toasterServiceMock = {
      showErrorToast: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [VehicleDetails],
      providers: [
        { provide: LoaderService, useValue: loaderServiceMock },
        { provide: RetryService, useValue: retryServiceMock },
        { provide: VehiclesDataService, useValue: vehiclesDataServiceMock },
        { provide: ToasterService, useValue: toasterServiceMock },
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(VehicleDetails);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('id', 1);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should fetch vehicle data when initialized', () => {
    expect(vehiclesDataServiceMock.getVehicleById).toHaveBeenCalledWith(1);
    expect(component.vehicle()).toEqual(MOCK_VEHICLE);
    const headerElement = fixture.debugElement.query(By.css('h1')).nativeElement;
    expect(headerElement.textContent).toContain('Tesla');
  });

  it('should show "Loading..." when loaderService is true', () => {
    loaderServiceMock.loading.set(true);
    fixture.detectChanges();
    const loadingText = fixture.nativeElement.textContent;
    expect(loadingText).toContain('Loading Vehicle Details...');
    const card = fixture.debugElement.query(By.css('app-vehicle-card'));
    expect(card).toBeNull();
  });

  it('should show Retry button when error occurs', () => {
    retryServiceMock.allowErrorRetry.set(true);
    fixture.detectChanges();
    const errorText = fixture.nativeElement.textContent;
    expect(errorText).toContain('error while loading');

    const button = fixture.debugElement.query(By.css('button'));
    expect(button).toBeTruthy();
  });

  it('should call retryService.retry() when Retry button is clicked', () => {
    retryServiceMock.allowErrorRetry.set(true);
    fixture.detectChanges();

    const button = fixture.debugElement.query(By.css('button'));
    button.triggerEventHandler('click', null);

    expect(retryServiceMock.retry).toHaveBeenCalled();
  });

  it('should show "Not Found" message if vehicle is null', () => {
    vehiclesDataServiceMock.getVehicleById.mockReturnValue(of(null));
    fixture.componentRef.setInput('id', 999);
    fixture.detectChanges();

    const notFoundText = fixture.nativeElement.textContent;
    expect(notFoundText).toContain('Sorry, vehicle not found');
  });
});
