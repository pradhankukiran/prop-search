import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { catchError, debounceTime, of, switchMap, tap } from 'rxjs';
import {
  DEFAULT_SEARCH_FILTERS,
  DEFAULT_SEARCH_PAGE_SIZE,
  PROPERTY_TYPES,
  type PropertySummary,
  type PropertyType,
  type SearchFilters,
  type SearchResponse,
} from '../../core/data/models';
import { PropertyApiService } from '../../core/services/property-api.service';
import { SavedPropertyStore } from '../../core/services/saved-property-store';
import { SavedSearchStore } from '../../core/services/saved-search-store';
import { CompareStore } from '../../core/services/compare-store';
import { PropertyCard } from '../../shared/ui/property-card';
import { PropertyQuickView } from '../../shared/ui/property-quick-view';
import { MarketMap } from '../../shared/ui/market-map';

const EMPTY_SEARCH_RESPONSE: SearchResponse = {
  items: [],
  total: 0,
  averagePrice: 0,
  marketPulse: {
    medianDays: 0,
    newThisWeek: 0,
    investorYield: 0,
  },
  neighborhoods: [],
  pagination: {
    page: 1,
    pageSize: DEFAULT_SEARCH_PAGE_SIZE,
    total: 0,
    totalPages: 1,
    from: 0,
    to: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  },
  filterMetadata: {
    applied: DEFAULT_SEARCH_FILTERS,
    priceRange: {
      min: 0,
      max: 0,
    },
    propertyTypeCounts: PROPERTY_TYPES.map((type) => ({ type, count: 0 })),
  },
};

@Component({
  selector: 'app-search-page',
  imports: [CurrencyPipe, MarketMap, PropertyCard, ScrollingModule],
  template: `
    <section class="page-shell">
      <div class="mb-6 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p class="eyebrow">Search</p>
          <h1 class="mt-3 font-display text-[clamp(2.6rem,5vw,4.5rem)] leading-[0.92] tracking-tight text-[var(--ink)]">
            Property search
          </h1>
          <p class="mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">
            Live HTTP mocks, signal-driven filters, and a virtualized result list.
          </p>
        </div>
        <div class="grid gap-3 sm:grid-cols-3" aria-live="polite" aria-atomic="true">
          <div class="border border-[var(--line)] bg-white px-4 py-4">
            <p class="eyebrow" id="match-count-label">Matches</p>
            <p class="mt-2 text-2xl font-semibold tracking-tight text-[var(--ink)]" aria-labelledby="match-count-label">{{ results().total }}</p>
          </div>
          <div class="border border-[var(--line)] bg-white px-4 py-4">
            <p class="eyebrow">Average ask</p>
            <p class="mt-2 text-2xl font-semibold tracking-tight text-[var(--ink)]">
              {{ results().averagePrice | currency: 'USD' : 'symbol' : '1.0-0' }}
            </p>
          </div>
          <div class="border border-[var(--line)] bg-white px-4 py-4">
            <p class="eyebrow">Median DOM</p>
            <p class="mt-2 text-2xl font-semibold tracking-tight text-[var(--ink)]">
              {{ results().marketPulse.medianDays }}
            </p>
          </div>
        </div>
      </div>

      <div class="glass-panel mt-6 p-5" role="search" aria-label="Property filters">
        <div class="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))]">
          <label class="space-y-2">
            <span class="eyebrow">Search</span>
            <input
              #queryField
              type="text"
              class="field-input"
              [value]="filters().query"
              placeholder="Neighborhood, street, or listing vibe"
              (input)="patchFilters({ query: queryField.value })"
            />
          </label>

          <label class="space-y-2">
            <span class="eyebrow">Max price</span>
            <select class="field-input" [value]="filters().maxPrice" #priceField (change)="patchFilters({ maxPrice: +priceField.value })">
              @for (price of priceOptions; track price) {
                <option [value]="price">{{ price | currency: 'USD' : 'symbol' : '1.0-0' }}</option>
              }
            </select>
          </label>

          <label class="space-y-2">
            <span class="eyebrow">Beds</span>
            <select class="field-input" [value]="filters().beds" #bedsField (change)="patchFilters({ beds: +bedsField.value })">
              @for (bed of countOptions; track bed) {
                <option [value]="bed">{{ bed }}+</option>
              }
            </select>
          </label>

          <label class="space-y-2">
            <span class="eyebrow">Baths</span>
            <select class="field-input" [value]="filters().baths" #bathsField (change)="patchFilters({ baths: +bathsField.value })">
              @for (bath of countOptions; track bath) {
                <option [value]="bath">{{ bath }}+</option>
              }
            </select>
          </label>

          <label class="space-y-2">
            <span class="eyebrow">Sort</span>
            <select class="field-input" [value]="filters().sort" #sortField (change)="updateSort(sortField.value)">
              @for (option of sortOptions; track option.value) {
                <option [value]="option.value">{{ option.label }}</option>
              }
            </select>
          </label>
        </div>

        <div class="mt-4 flex flex-wrap items-center gap-3">
          @for (type of propertyTypes; track type) {
            <button
              type="button"
              class="filter-pill"
              [class.filter-pill-active]="filters().propertyTypes.includes(type)"
              (click)="toggleType(type)"
            >
              {{ type }} <span class="text-[0.7rem] tracking-normal">{{ typeCount(type) }}</span>
            </button>
          }
          <button
            type="button"
            class="filter-pill"
            [class.filter-pill-active]="filters().onlyOpenHouse"
            (click)="patchFilters({ onlyOpenHouse: !filters().onlyOpenHouse })"
          >
            Open house
          </button>
          <button type="button" class="btn-secondary ml-auto" (click)="saveCurrentSearch()">Save search</button>
          <button type="button" class="btn-secondary" (click)="resetFilters()">Reset filters</button>
        </div>
      </div>

      <div class="mt-6 grid gap-6 2xl:grid-cols-[minmax(0,1.25fr)_420px]">
        <section class="glass-panel min-w-0 p-5">
          <div class="flex items-end justify-between gap-4">
            <div>
              <p class="eyebrow">Virtualized List</p>
              <h2 class="mt-2 font-display text-[2rem] leading-none text-[var(--ink)]">Active matches</h2>
            </div>
            <div class="flex items-end gap-4">
              <div class="text-right">
                <p class="text-xs uppercase tracking-[0.22em] text-[var(--muted)]">Open houses</p>
                <p class="mt-2 text-2xl font-semibold tracking-tight text-[var(--ink)]">
                  {{ results().marketPulse.newThisWeek }}
                </p>
              </div>
              <label class="space-y-2">
                <span class="eyebrow">Page size</span>
                <select class="field-input min-w-[112px] py-2" [value]="pageSize()" #pageSizeField (change)="updatePageSize(+pageSizeField.value)">
                  @for (size of pageSizeOptions; track size) {
                    <option [value]="size">{{ size }}</option>
                  }
                </select>
              </label>
            </div>
          </div>

          @if (loading()) {
            <div class="mt-5 space-y-3">
              @for (placeholder of skeletons; track placeholder) {
                <div class="h-[224px] animate-pulse border border-[var(--line)] bg-white"></div>
              }
            </div>
          } @else if (results().items.length === 0) {
            <div class="mt-5 border border-dashed border-[var(--line)] bg-white p-8 text-center">
              <p class="eyebrow">No matches</p>
              <p class="mt-3 font-display text-[2rem] text-[var(--ink)]">Shift the filter mix.</p>
              <p class="mt-3 text-sm leading-6 text-[var(--muted)]">
                The query is intentionally strict so you can show how the interface responds to empty states.
              </p>
            </div>
          } @else {
            <cdk-virtual-scroll-viewport class="mt-5 h-[1040px] overflow-hidden" [itemSize]="240" [minBufferPx]="960" [maxBufferPx]="1440">
              <div class="space-y-3">
                <div *cdkVirtualFor="let property of results().items; trackBy: trackByPropertyId" class="pb-3">
                  <app-property-card
                    [property]="property"
                    [isSaved]="savedStore.isSaved(property.id)"
                    [saving]="savedStore.isSaving(property.id)"
                    [selected]="selectedPropertyId() === property.id"
                    [comparing]="compareStore.isComparing(property.id)"
                    (selectProperty)="selectedPropertyId.set($event)"
                    (toggleSaved)="savedStore.toggle($event)"
                    (quickView)="quickView.open($event)"
                    (toggleCompare)="compareStore.toggle($event)"
                  />
                </div>
              </div>
            </cdk-virtual-scroll-viewport>

            <nav class="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-4 text-sm text-[var(--muted)]" aria-label="Search results pagination">
              <p aria-live="polite">
                Showing {{ results().pagination.from }}-{{ results().pagination.to }} of
                {{ results().pagination.total }} results
              </p>
              <div class="flex items-center gap-2">
                <span class="text-xs uppercase tracking-[0.22em]">Page {{ results().pagination.page }} / {{ results().pagination.totalPages }}</span>
                <button type="button" class="btn-secondary" [disabled]="!results().pagination.hasPreviousPage" (click)="goToPage(results().pagination.page - 1)" aria-label="Go to previous page">
                  Previous
                </button>
                <button type="button" class="btn-secondary" [disabled]="!results().pagination.hasNextPage" (click)="goToPage(results().pagination.page + 1)" aria-label="Go to next page">
                  Next
                </button>
              </div>
            </nav>
          }
        </section>

        <aside class="space-y-6">
          @defer (when results().items.length > 0) {
            <app-market-map
              [properties]="results().items"
              [selectedId]="selectedPropertyId()"
              (propertySelected)="selectedPropertyId.set($event)"
            />
          } @placeholder {
            <div class="glass-panel h-[496px] animate-pulse"></div>
          }

          @if (savedSearchStore.count() > 0) {
            <section class="glass-panel p-5">
              <div class="flex items-center justify-between gap-3">
                <div>
                  <p class="eyebrow">Saved searches</p>
                  <h2 class="mt-2 font-display text-[2rem] leading-none text-[var(--ink)]">Quick filters</h2>
                </div>
                <span class="stat-chip">{{ savedSearchStore.count() }}</span>
              </div>
              <div class="mt-5 space-y-3">
                @for (search of savedSearchStore.searches(); track search.id) {
                  <div class="rounded-[22px] border border-[var(--line)] bg-white/72 px-4 py-4">
                    <div class="flex items-start justify-between gap-3">
                      <div>
                        <p class="text-base font-semibold text-[var(--ink)]">{{ search.name }}</p>
                        <p class="mt-1 text-sm text-[var(--muted)]">
                          {{ search.filters.beds }}+ beds · {{ search.filters.maxPrice | currency: 'USD' : 'symbol' : '1.0-0' }} max
                        </p>
                      </div>
                      <button type="button" class="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--muted)] hover:text-[var(--ink)]" (click)="savedSearchStore.remove(search.id)">×</button>
                    </div>
                    <button type="button" class="btn-secondary mt-3 w-full justify-center" (click)="loadSavedSearch(search.filters)">Apply</button>
                  </div>
                }
              </div>
            </section>
          }

          <section class="glass-panel p-5">
            <div class="flex items-center justify-between gap-3">
              <div>
                <p class="eyebrow">Neighborhoods</p>
                <h2 class="mt-2 font-display text-[2rem] leading-none text-[var(--ink)]">Where demand clusters</h2>
              </div>
              <span class="stat-chip">{{ results().neighborhoods.length }} areas</span>
            </div>
            <div class="mt-5 space-y-3">
              @for (area of results().neighborhoods; track area.name) {
                <div class="rounded-[22px] border border-[var(--line)] bg-white/72 px-4 py-4">
                  <div class="flex items-start justify-between gap-4">
                    <div>
                      <p class="text-base font-semibold text-[var(--ink)]">{{ area.name }}</p>
                      <p class="mt-1 text-sm text-[var(--muted)]">{{ area.hottestStreet }}</p>
                    </div>
                    <span class="stat-chip">{{ area.activeListings }} live</span>
                  </div>
                  <div class="mt-4 flex items-end justify-between gap-3">
                    <div>
                      <p class="text-[0.68rem] uppercase tracking-[0.22em] text-[var(--muted)]">Average ask</p>
                      <p class="mt-1 text-xl font-semibold tracking-tight text-[var(--ink)]">
                        {{ area.avgPrice | currency: 'USD' : 'symbol' : '1.0-0' }}
                      </p>
                    </div>
                    <button type="button" class="btn-secondary" (click)="patchFilters({ query: area.name })">Explore</button>
                  </div>
                </div>
              }
            </div>
          </section>
        </aside>
      </div>
    </section>
  `,
})
export class SearchPage {
  private readonly api = inject(PropertyApiService);
  protected readonly savedStore = inject(SavedPropertyStore);
  protected readonly savedSearchStore = inject(SavedSearchStore);
  protected readonly compareStore = inject(CompareStore);
  protected readonly quickView = inject(PropertyQuickView);

  protected readonly propertyTypes = PROPERTY_TYPES;
  protected readonly countOptions = [1, 2, 3, 4, 5];
  protected readonly priceOptions = [650_000, 850_000, 1_050_000, 1_350_000, 1_600_000];
  protected readonly sortOptions = [
    { value: 'recommended', label: 'Recommended' },
    { value: 'newest', label: 'Newest' },
    { value: 'price-desc', label: 'Price: high to low' },
    { value: 'price-asc', label: 'Price: low to high' },
    { value: 'yield', label: 'Best yield' },
  ] as const;
  protected readonly skeletons = [1, 2, 3];
  protected readonly pageSizeOptions = [24, 48, 96];

  protected readonly filters = signal<SearchFilters>(DEFAULT_SEARCH_FILTERS);
  protected readonly page = signal(1);
  protected readonly pageSize = signal(DEFAULT_SEARCH_PAGE_SIZE);
  protected readonly loading = signal(true);
  private readonly searchRequest = computed(() => ({
    filters: this.filters(),
    page: this.page(),
    pageSize: this.pageSize(),
  }));

  protected readonly results = toSignal(
    toObservable(this.searchRequest).pipe(
      debounceTime(140),
      tap(() => this.loading.set(true)),
      switchMap((request) =>
        this.api.searchProperties(request.filters, {
          page: request.page,
          pageSize: request.pageSize,
        }).pipe(
          catchError(() => of(EMPTY_SEARCH_RESPONSE)),
          tap(() => this.loading.set(false)),
        ),
      ),
    ),
    { initialValue: EMPTY_SEARCH_RESPONSE },
  );

  protected readonly selectedPropertyId = linkedSignal<PropertySummary[], string>({
    source: () => this.results().items,
    computation: (items, previous) => {
      if (items.length === 0) return '';
      if (previous && items.some((property) => property.id === previous.value)) return previous.value;
      return items[0].id;
    },
  });

  protected patchFilters(patch: Partial<SearchFilters>) {
    this.filters.update((current) => ({ ...current, ...patch }));
    this.page.set(1);
  }

  protected toggleType(type: (typeof PROPERTY_TYPES)[number]) {
    this.filters.update((current) => ({
      ...current,
      propertyTypes: current.propertyTypes.includes(type)
        ? current.propertyTypes.filter((item) => item !== type)
        : [...current.propertyTypes, type],
    }));
  }

  protected resetFilters() {
    this.filters.set(DEFAULT_SEARCH_FILTERS);
    this.page.set(1);
    this.pageSize.set(DEFAULT_SEARCH_PAGE_SIZE);
  }

  protected updateSort(value: string) {
    this.patchFilters({ sort: value as SearchFilters['sort'] });
  }

  protected updatePageSize(value: number) {
    this.pageSize.set(value);
    this.page.set(1);
  }

  protected goToPage(page: number) {
    this.page.set(page);
  }

  protected typeCount(type: PropertyType) {
    return this.results().filterMetadata.propertyTypeCounts.find((entry) => entry.type === type)?.count ?? 0;
  }

  protected saveCurrentSearch() {
    const filters = this.filters();
    const parts: string[] = [];
    if (filters.query) parts.push(filters.query);
    if (filters.propertyTypes.length) parts.push(filters.propertyTypes.join(', '));
    if (filters.beds > DEFAULT_SEARCH_FILTERS.beds) parts.push(`${filters.beds}+ beds`);
    const name = parts.length > 0 ? parts.join(' · ') : `Search ${this.savedSearchStore.count() + 1}`;
    this.savedSearchStore.save(name, filters);
  }

  protected loadSavedSearch(filters: SearchFilters) {
    this.filters.set({ ...filters });
    this.page.set(1);
  }

  protected trackByPropertyId(_index: number, property: PropertySummary) {
    return property.id;
  }
}
