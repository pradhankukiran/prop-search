import { DEFAULT_SEARCH_FILTERS } from './models';
import {
  getManagedListings,
  removeSavedProperty,
  saveProperty,
  searchProperties,
  upsertManagedListing,
} from './mock-data';

describe('mock data', () => {
  it('filters inventory by beds, price, and open house availability', () => {
    const response = searchProperties({
      ...DEFAULT_SEARCH_FILTERS,
      beds: 4,
      maxPrice: 1_200_000,
      onlyOpenHouse: true,
    });

    expect(response.items.length).toBeGreaterThan(0);
    expect(response.items.every((property) => property.beds >= 4)).toBe(true);
    expect(response.items.every((property) => property.price <= 1_200_000)).toBe(true);
    expect(response.items.every((property) => Boolean(property.openHouseSlot))).toBe(true);
    expect(response.filterMetadata.applied.beds).toBe(4);
  });

  it('returns pagination metadata for large result sets', () => {
    const response = searchProperties(DEFAULT_SEARCH_FILTERS, { page: 2, pageSize: 24 });

    expect(response.total).toBeGreaterThan(response.pagination.pageSize);
    expect(response.pagination.page).toBe(2);
    expect(response.pagination.pageSize).toBe(24);
    expect(response.pagination.totalPages).toBeGreaterThan(2);
    expect(response.pagination.hasPreviousPage).toBe(true);
    expect(response.pagination.from).toBe(25);
    expect(response.items.length).toBeLessThanOrEqual(24);
  });

  it('persists new managed listings into the listing board', () => {
    const created = upsertManagedListing({
      title: 'Showcase-ready townhouse in Zilker',
      neighborhood: 'Zilker',
      propertyType: 'Townhome',
      price: 995_000,
      beds: 3,
      baths: 3,
      areaSqFt: 2_050,
      stage: 'review',
      description:
        'Freshly staged with a strong launch angle, polished copy, and enough detail to drive high-intent saves.',
    });

    const listings = getManagedListings();
    expect(listings.some((listing) => listing.id === created.id)).toBe(true);
  });

  it('adds and removes saved properties through the in-memory store helpers', () => {
    const [candidate] = searchProperties(DEFAULT_SEARCH_FILTERS).items;
    const saved = saveProperty(candidate.id);

    expect(saved?.id).toBe(candidate.id);
    expect(removeSavedProperty(candidate.id)).toBe(true);
  });
});
