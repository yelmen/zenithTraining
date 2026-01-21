import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { By } from '@angular/platform-browser'; // DOM elementlerini seçmek için şart
import { signal } from '@angular/core'; // Mock servisler için şart
import { of } from 'rxjs';

import { Search } from './search';
import { VehiclesDataService } from '../../data-access/vehicles-data.service';
import { ToasterService } from '../../../../shared/services/toaster-service';
import { LoaderService } from '../../../../shared/services/loader-service';
import { RetryService } from '../../../../shared/services/retry-service';
import { Vehicle } from '../../data-access/types/vehicle';

describe('Search Component', () => {
  let component: Search;
  let fixture: ComponentFixture<Search>;

  const MOCK_VEHICLE: Vehicle = {
    id: 1,
    make: 'Tesla',
    model: 'Model Y',
    tags: [],
    monthlyNetCost: 50000,
    imageUrl: ''
  };

  const MOCK_MANUFACTURERS = [
    { id: 1, name: 'Tesla' },
    { id: 2, name: 'Ford' },
    { id: 3, name: 'BMW' }
  ];

  let vehiclesDataServiceMock: { findVehicles: any, getManufacturers: any };
  let toasterServiceMock: { showErrorToast: any };
  let loaderServiceMock: { loading: any, start: any, stop: any };
  let retryServiceMock: { allowErrorRetry: any, retry: any };

  beforeEach(async () => {
    vehiclesDataServiceMock = {
      findVehicles: vi.fn().mockReturnValue(of([MOCK_VEHICLE])),
      getManufacturers: vi.fn().mockReturnValue(of(MOCK_MANUFACTURERS))
    };

    toasterServiceMock = {
      showErrorToast: vi.fn()
    };

    loaderServiceMock = {
      loading: signal(false),
      start: vi.fn(),
      stop: vi.fn()
    };

    retryServiceMock = {
      allowErrorRetry: signal(false),
      retry: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [Search],
      providers: [
        { provide: VehiclesDataService, useValue: vehiclesDataServiceMock },
        { provide: ToasterService, useValue: toasterServiceMock },
        { provide: LoaderService, useValue: loaderServiceMock },
        { provide: RetryService, useValue: retryServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Search);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should load manufacturers and all vehicles on initialization', () => {
    expect(vehiclesDataServiceMock.getManufacturers).toHaveBeenCalled();
    expect(vehiclesDataServiceMock.findVehicles).toHaveBeenCalledWith({});
  });

  it('should trigger search with typed value when Enter is pressed', () => {
    vehiclesDataServiceMock.findVehicles.mockClear();

    component.searchControl.setValue('Ferrari');

    const inputDebugEl = fixture.debugElement.query(By.css('input'));
    inputDebugEl.triggerEventHandler('keydown.enter', {});

    fixture.detectChanges();

    expect(vehiclesDataServiceMock.findVehicles).toHaveBeenCalledWith({ makeName: 'Ferrari' });
  });

  it('should reset search (fetch all) when input is cleared', () => {
    component.selectedMake.set('BMW');
    vehiclesDataServiceMock.findVehicles.mockClear();

    component.searchControl.setValue('');

    const inputDebugEl = fixture.debugElement.query(By.css('input'));
    inputDebugEl.triggerEventHandler('input', { target: { value: '' } });

    fixture.detectChanges();
    expect(component.selectedMake()).toBeUndefined();
    expect(vehiclesDataServiceMock.findVehicles).toHaveBeenCalledWith({});
  });

  it('should call retryService.retry() when retry button is clicked', () => {
    retryServiceMock.allowErrorRetry.set(true);
    fixture.detectChanges();

    const btn = fixture.debugElement.query(By.css('button'));
    btn.triggerEventHandler('click', null);

    expect(retryServiceMock.retry).toHaveBeenCalled();
  });

  it('should show loader when loading is true', () => {
    loaderServiceMock.loading.set(true);
    fixture.detectChanges();

    const loadingText = fixture.nativeElement.textContent;
    expect(loadingText).toContain('Loading Vehicles...');

    const listComponent = fixture.debugElement.query(By.css('app-vehicle-list'));
    expect(listComponent).toBeNull();
  });

  it('should show error message when retryService allows it', () => {
    retryServiceMock.allowErrorRetry.set(true);
    loaderServiceMock.loading.set(false);
    fixture.detectChanges();

    const errorText = fixture.nativeElement.textContent;
    expect(errorText).toContain('Sorry we encountered an error');
  });

  it('should show "no vehicles found" when list is empty', () => {
    vehiclesDataServiceMock.findVehicles.mockReturnValue(of([]));

    loaderServiceMock.loading.set(false);
    retryServiceMock.allowErrorRetry.set(false);

    component.selectedMake.set('BugattiVeyron');
    fixture.detectChanges();

    const emptyText = fixture.nativeElement.textContent;
    expect(emptyText).toContain('Sorry, no vehicles found');
  });

  it('should filter manufacturers list locally after debounce time', () => {
    vi.useFakeTimers();
    component.searchControl.setValue('Tes');
    vi.advanceTimersByTime(300);
    fixture.detectChanges();
    const filtered = component.filteredManufacturers();
    expect(filtered.length).toBe(1);
    expect(filtered[0].name).toBe('Tesla');

    vi.useRealTimers();
  });
});
