import { delay, http, HttpResponse } from 'msw';
import {
  DEFAULT_SEARCH_FILTERS,
  DEFAULT_SEARCH_PAGE_SIZE,
  PROPERTY_TYPES,
  SEARCH_SORTS,
  type ListingDraftPayload,
  type PropertyType,
  type SearchFilters,
  type SearchSort,
} from '../app/core/data/models';
import {
  getDashboardOverview,
  getManagedListing,
  getManagedListings,
  getPropertyDetail,
  getSavedProperties,
  removeSavedProperty,
  saveProperty,
  searchProperties,
  upsertManagedListing,
} from '../app/core/data/mock-data';

function parseNumber(input: string | null, fallback: number): number {
  const parsed = Number(input);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseSort(input: string | null): SearchSort {
  return SEARCH_SORTS.includes(input as SearchSort) ? (input as SearchSort) : DEFAULT_SEARCH_FILTERS.sort;
}

function parseTypes(values: string[]): PropertyType[] {
  return values.filter((value): value is PropertyType => PROPERTY_TYPES.includes(value as PropertyType));
}

function buildSearchFilters(url: URL): SearchFilters {
  return {
    query: url.searchParams.get('q') ?? '',
    propertyTypes: parseTypes(url.searchParams.getAll('type')),
    maxPrice: parseNumber(url.searchParams.get('maxPrice'), DEFAULT_SEARCH_FILTERS.maxPrice),
    beds: parseNumber(url.searchParams.get('beds'), DEFAULT_SEARCH_FILTERS.beds),
    baths: parseNumber(url.searchParams.get('baths'), DEFAULT_SEARCH_FILTERS.baths),
    sort: parseSort(url.searchParams.get('sort')),
    onlyOpenHouse: url.searchParams.get('openHouse') === 'true',
  };
}

function buildPagination(url: URL) {
  return {
    page: parseNumber(url.searchParams.get('page'), 1),
    pageSize: parseNumber(url.searchParams.get('pageSize'), DEFAULT_SEARCH_PAGE_SIZE),
  };
}

export const handlers = [
  http.get('/api/properties', async ({ request }) => {
    await delay(220);
    const url = new URL(request.url);
    return HttpResponse.json(searchProperties(buildSearchFilters(url), buildPagination(url)));
  }),
  http.get('/api/properties/:id', async ({ params }) => {
    await delay(160);
    const property = getPropertyDetail(String(params['id']));

    if (!property) {
      return new HttpResponse(null, { status: 404 });
    }

    return HttpResponse.json(property);
  }),
  http.get('/api/dashboard/overview', async () => {
    await delay(180);
    return HttpResponse.json(getDashboardOverview());
  }),
  http.get('/api/managed-listings', async () => {
    await delay(200);
    return HttpResponse.json(getManagedListings());
  }),
  http.get('/api/managed-listings/:id', async ({ params }) => {
    await delay(140);
    const listing = getManagedListing(String(params['id']));

    if (!listing) {
      return new HttpResponse(null, { status: 404 });
    }

    return HttpResponse.json(listing);
  }),
  http.post('/api/managed-listings', async ({ request }) => {
    await delay(260);
    const payload = (await request.json()) as ListingDraftPayload;
    return HttpResponse.json(upsertManagedListing(payload), { status: 201 });
  }),
  http.patch('/api/managed-listings/:id', async ({ params, request }) => {
    await delay(260);
    const payload = (await request.json()) as ListingDraftPayload;
    return HttpResponse.json(upsertManagedListing(payload, String(params['id'])));
  }),
  http.get('/api/saved-properties', async () => {
    await delay(120);
    return HttpResponse.json(getSavedProperties());
  }),
  http.post('/api/saved-properties/:id', async ({ params }) => {
    await delay(120);
    const property = saveProperty(String(params['id']));

    if (!property) {
      return new HttpResponse(null, { status: 404 });
    }

    return HttpResponse.json(property, { status: 201 });
  }),
  http.delete('/api/saved-properties/:id', async ({ params }) => {
    await delay(100);
    const removed = removeSavedProperty(String(params['id']));
    return new HttpResponse(null, { status: removed ? 204 : 404 });
  }),
  http.get('*', async ({ request }) => {
    const url = new URL(request.url);
    const isDocumentNavigation =
      request.mode === 'navigate' || request.destination === 'document';

    if (
      !isDocumentNavigation ||
      url.pathname.startsWith('/api') ||
      url.pathname.startsWith('/mockServiceWorker.js') ||
      /\.[a-z0-9]+$/i.test(url.pathname)
    ) {
      return;
    }

    const appShell = await fetch('/');

    if (!appShell.ok) {
      return;
    }

    return new HttpResponse(await appShell.text(), {
      headers: {
        'Content-Type': 'text/html',
      },
    });
  }),
];
