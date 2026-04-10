export const PROPERTY_TYPES = ['House', 'Condo', 'Townhome', 'Loft'] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const SEARCH_SORTS = [
  'recommended',
  'price-desc',
  'price-asc',
  'newest',
  'yield',
] as const;
export type SearchSort = (typeof SEARCH_SORTS)[number];

export const LISTING_STAGES = ['active', 'review', 'draft'] as const;
export type ListingStage = (typeof LISTING_STAGES)[number];

export type PropertyStatus = 'For Sale' | 'New This Week' | 'Price Cut' | 'Pending';

export interface MapPoint {
  x: number;
  y: number;
}

export interface AgentProfile {
  name: string;
  title: string;
  avatar: string;
  responseTime: string;
}

export interface PropertySummary {
  id: string;
  title: string;
  address: string;
  neighborhood: string;
  city: string;
  propertyType: PropertyType;
  status: PropertyStatus;
  price: number;
  beds: number;
  baths: number;
  areaSqFt: number;
  coverImage: string;
  badges: string[];
  description: string;
  daysOnMarket: number;
  listedAt: string;
  mapPoint: MapPoint;
  saveCount: number;
  views: number;
  enquiries: number;
  yieldEstimate: number;
  monthlyEstimate: number;
  walkScore: number;
  schoolScore: number;
  openHouseSlot: string | null;
}

export interface PropertyDetail extends PropertySummary {
  gallery: string[];
  annualTax: number;
  hoa: number;
  commuteMinutes: number;
  features: string[];
  nearby: string[];
  agent: AgentProfile;
}

export interface NeighborhoodSnapshot {
  name: string;
  avgPrice: number;
  activeListings: number;
  hottestStreet: string;
}

export interface SearchPagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  from: number;
  to: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface SearchFacetCount {
  type: PropertyType;
  count: number;
}

export interface SearchFilterMetadata {
  applied: SearchFilters;
  priceRange: {
    min: number;
    max: number;
  };
  propertyTypeCounts: SearchFacetCount[];
}

export interface SearchResponse {
  items: PropertySummary[];
  total: number;
  averagePrice: number;
  marketPulse: {
    medianDays: number;
    newThisWeek: number;
    investorYield: number;
  };
  neighborhoods: NeighborhoodSnapshot[];
  pagination: SearchPagination;
  filterMetadata: SearchFilterMetadata;
}

export interface SearchFilters {
  query: string;
  propertyTypes: PropertyType[];
  maxPrice: number;
  beds: number;
  baths: number;
  sort: SearchSort;
  onlyOpenHouse: boolean;
}

export const DEFAULT_SEARCH_FILTERS: SearchFilters = {
  query: '',
  propertyTypes: [],
  maxPrice: 1_600_000,
  beds: 2,
  baths: 2,
  sort: 'recommended',
  onlyOpenHouse: false,
};

export const DEFAULT_SEARCH_PAGE_SIZE = 24;
export const MAX_SEARCH_PAGE_SIZE = 96;

export interface DashboardMetric {
  label: string;
  value: string;
  delta: string;
  hint: string;
  tone: 'accent' | 'secondary' | 'neutral';
}

export interface TrendPoint {
  label: string;
  views: number;
  leads: number;
}

export interface PipelineStage {
  label: string;
  count: number;
  tone: 'accent' | 'secondary' | 'neutral';
}

export interface NeighborhoodPerformance {
  name: string;
  avgPrice: number;
  activeListings: number;
  avgYield: number;
  watchlist: string;
}

export interface DashboardOverview {
  metrics: DashboardMetric[];
  trend: TrendPoint[];
  pipeline: PipelineStage[];
  neighborhoods: NeighborhoodPerformance[];
  highlights: string[];
}

export interface ManagedListing {
  id: string;
  title: string;
  neighborhood: string;
  coverImage: string;
  price: number;
  stage: ListingStage;
  lastUpdated: string;
  leads: number;
  saves: number;
  completion: number;
  propertyType: PropertyType;
}

export interface ListingDraftPayload {
  title: string;
  neighborhood: string;
  propertyType: PropertyType;
  price: number;
  beds: number;
  baths: number;
  areaSqFt: number;
  stage: ListingStage;
  description: string;
}
