import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { SavedPropertyStore } from './saved-property-store';
import { searchProperties } from '../data/mock-data';
import { DEFAULT_SEARCH_FILTERS, type PropertySummary } from '../data/models';

describe('SavedPropertyStore', () => {
  let store: SavedPropertyStore;
  let http: HttpTestingController;
  let sampleProperty: PropertySummary;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    sampleProperty = searchProperties(DEFAULT_SEARCH_FILTERS).items[0];
    store = TestBed.inject(SavedPropertyStore);
    http = TestBed.inject(HttpTestingController);

    const initReq = http.expectOne('/api/saved-properties');
    initReq.flush([sampleProperty]);
  });

  afterEach(() => http.verify());

  it('loads saved properties on construction', () => {
    expect(store.savedItems().length).toBe(1);
    expect(store.savedIds()).toContain(sampleProperty.id);
    expect(store.loading()).toBe(false);
  });

  it('reports a property as saved via isSaved', () => {
    expect(store.isSaved(sampleProperty.id)).toBe(true);
    expect(store.isSaved('nonexistent')).toBe(false);
  });

  it('toggles a saved property off via DELETE', () => {
    store.toggle(sampleProperty);
    expect(store.isSaving(sampleProperty.id)).toBe(true);

    const req = http.expectOne(`/api/saved-properties/${sampleProperty.id}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });

    expect(store.isSaving(sampleProperty.id)).toBe(false);
    expect(store.isSaved(sampleProperty.id)).toBe(false);
  });

  it('toggles an unsaved property on via POST', () => {
    const unsaved: PropertySummary = { ...sampleProperty, id: 'prop-99' };
    store.toggle(unsaved);

    const req = http.expectOne('/api/saved-properties/prop-99');
    expect(req.request.method).toBe('POST');
    req.flush(unsaved, { status: 201, statusText: 'Created' });

    expect(store.isSaved('prop-99')).toBe(true);
  });

  it('prevents duplicate toggles while saving', () => {
    store.toggle(sampleProperty);
    store.toggle(sampleProperty);

    const requests = http.match(`/api/saved-properties/${sampleProperty.id}`);
    expect(requests.length).toBe(1);
    requests[0].flush(null, { status: 204, statusText: 'No Content' });
  });
});
