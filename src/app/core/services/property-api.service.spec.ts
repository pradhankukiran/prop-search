import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { PropertyApiService } from './property-api.service';
import { DEFAULT_SEARCH_FILTERS } from '../data/models';

describe('PropertyApiService', () => {
  let api: PropertyApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(PropertyApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('sends search filters and pagination as query params', () => {
    const filters = { ...DEFAULT_SEARCH_FILTERS, beds: 4, maxPrice: 1_200_000, query: 'Downtown' };
    api.searchProperties(filters, { page: 2, pageSize: 48 }).subscribe();

    const req = http.expectOne((r) => r.url === '/api/properties');
    expect(req.request.params.get('beds')).toBe('4');
    expect(req.request.params.get('maxPrice')).toBe('1200000');
    expect(req.request.params.get('q')).toBe('Downtown');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('pageSize')).toBe('48');
    req.flush({ items: [] });
  });

  it('appends multiple property types as separate params', () => {
    const filters = { ...DEFAULT_SEARCH_FILTERS, propertyTypes: ['House' as const, 'Condo' as const] };
    api.searchProperties(filters, { page: 1, pageSize: 24 }).subscribe();

    const req = http.expectOne((r) => r.url === '/api/properties');
    expect(req.request.params.getAll('type')).toEqual(['House', 'Condo']);
    req.flush({ items: [] });
  });

  it('fetches a single property by id', () => {
    api.getProperty('prop-1').subscribe();
    const req = http.expectOne('/api/properties/prop-1');
    expect(req.request.method).toBe('GET');
    req.flush({ id: 'prop-1' });
  });

  it('fetches the dashboard overview', () => {
    api.getDashboardOverview().subscribe();
    const req = http.expectOne('/api/dashboard/overview');
    expect(req.request.method).toBe('GET');
    req.flush({ metrics: [] });
  });

  it('creates a managed listing via POST', () => {
    const payload = {
      title: 'Test', neighborhood: 'Downtown', propertyType: 'House' as const,
      price: 900_000, beds: 3, baths: 2, areaSqFt: 2000, stage: 'draft' as const,
      description: 'A test listing description with enough characters to pass validation easily.',
    };
    api.createManagedListing(payload).subscribe();

    const req = http.expectOne('/api/managed-listings');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ id: 'prop-new' });
  });

  it('updates a managed listing via PATCH', () => {
    const payload = {
      title: 'Updated', neighborhood: 'Mueller', propertyType: 'Condo' as const,
      price: 750_000, beds: 2, baths: 2, areaSqFt: 1400, stage: 'review' as const,
      description: 'An updated listing description with enough characters to pass validation requirements.',
    };
    api.updateManagedListing('prop-5', payload).subscribe();

    const req = http.expectOne('/api/managed-listings/prop-5');
    expect(req.request.method).toBe('PATCH');
    req.flush({ id: 'prop-5' });
  });
});
