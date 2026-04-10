import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type {
  SearchPagination,
  DashboardOverview,
  ListingDraftPayload,
  ManagedListing,
  PropertyDetail,
  SearchFilters,
  SearchResponse,
} from '../data/models';

@Injectable({ providedIn: 'root' })
export class PropertyApiService {
  private readonly http = inject(HttpClient);

  searchProperties(filters: SearchFilters, pagination: Pick<SearchPagination, 'page' | 'pageSize'>) {
    let params = new HttpParams()
      .set('maxPrice', String(filters.maxPrice))
      .set('beds', String(filters.beds))
      .set('baths', String(filters.baths))
      .set('sort', filters.sort)
      .set('openHouse', String(filters.onlyOpenHouse))
      .set('page', String(pagination.page))
      .set('pageSize', String(pagination.pageSize));

    if (filters.query.trim()) {
      params = params.set('q', filters.query.trim());
    }

    for (const type of filters.propertyTypes) {
      params = params.append('type', type);
    }

    return this.http.get<SearchResponse>('/api/properties', { params });
  }

  getProperty(id: string) {
    return this.http.get<PropertyDetail>(`/api/properties/${id}`);
  }

  getDashboardOverview() {
    return this.http.get<DashboardOverview>('/api/dashboard/overview');
  }

  getManagedListings() {
    return this.http.get<ManagedListing[]>('/api/managed-listings');
  }

  getManagedListing(id: string) {
    return this.http.get<ManagedListing>(`/api/managed-listings/${id}`);
  }

  createManagedListing(payload: ListingDraftPayload) {
    return this.http.post<ManagedListing>('/api/managed-listings', payload);
  }

  updateManagedListing(id: string, payload: ListingDraftPayload) {
    return this.http.patch<ManagedListing>(`/api/managed-listings/${id}`, payload);
  }
}
