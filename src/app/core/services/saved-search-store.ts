import { Injectable, computed, signal } from '@angular/core';
import { DEFAULT_SEARCH_FILTERS, type SearchFilters } from '../data/models';

export interface SavedSearch {
  id: string;
  name: string;
  filters: SearchFilters;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class SavedSearchStore {
  readonly searches = signal<SavedSearch[]>([]);
  readonly count = computed(() => this.searches().length);

  save(name: string, filters: SearchFilters) {
    const search: SavedSearch = {
      id: `search-${Date.now()}`,
      name,
      filters: { ...filters },
      createdAt: new Date().toISOString(),
    };
    this.searches.update((items) => [search, ...items]);
    return search;
  }

  remove(id: string) {
    this.searches.update((items) => items.filter((s) => s.id !== id));
  }

  get(id: string): SavedSearch | undefined {
    return this.searches().find((s) => s.id === id);
  }
}
