import { faker } from '@faker-js/faker';
import {
  DEFAULT_SEARCH_FILTERS,
  DEFAULT_SEARCH_PAGE_SIZE,
  LISTING_STAGES,
  MAX_SEARCH_PAGE_SIZE,
  PROPERTY_TYPES,
  SEARCH_SORTS,
  type DashboardMetric,
  type DashboardOverview,
  type ListingDraftPayload,
  type ListingStage,
  type ManagedListing,
  type NeighborhoodPerformance,
  type NeighborhoodSnapshot,
  type PropertyDetail,
  type PropertyStatus,
  type PropertySummary,
  type PropertyType,
  type SearchFilters,
  type SearchResponse,
  type SearchSort,
  type TrendPoint,
} from './models';

faker.seed(20260410);

type NeighborhoodSeed = {
  name: string;
  street: string;
  basePrice: number;
  mapPoint: {
    x: number;
    y: number;
  };
};

const AUSTIN_NEIGHBORHOODS: NeighborhoodSeed[] = [
  { name: 'Downtown', street: 'Congress Ave', basePrice: 995_000, mapPoint: { x: 54, y: 20 } },
  { name: 'South Congress', street: 'South 1st St', basePrice: 875_000, mapPoint: { x: 42, y: 48 } },
  { name: 'Mueller', street: 'Aldrich St', basePrice: 735_000, mapPoint: { x: 69, y: 28 } },
  { name: 'East Austin', street: 'East 12th St', basePrice: 695_000, mapPoint: { x: 64, y: 41 } },
  { name: 'Clarksville', street: 'West Lynn St', basePrice: 1_080_000, mapPoint: { x: 30, y: 31 } },
  { name: 'Zilker', street: 'Barton Springs Rd', basePrice: 915_000, mapPoint: { x: 38, y: 58 } },
  { name: 'Hyde Park', street: 'Duval St', basePrice: 715_000, mapPoint: { x: 56, y: 14 } },
  { name: 'Crestview', street: 'Burnet Rd', basePrice: 645_000, mapPoint: { x: 45, y: 10 } },
];

const HOME_IMAGE_SET = [
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1400&q=80',
];

const FEATURE_POOL = [
  'Chef-grade kitchen',
  'Pocket office',
  'Covered terrace',
  'Smart climate zoning',
  'EV-ready garage',
  'Polished concrete floors',
  'Walk-in pantry',
  'Flex guest suite',
  'Rooftop lounge',
  'Private plunge pool',
  'Pet wash station',
  'Built-in media wall',
];

const NEARBY_POOL = [
  'Morning coffee at Desnudo',
  'Bike lane to downtown',
  'Saturday farmer market',
  'Trailhead within 8 minutes',
  'Design district retail corridor',
  'High-frequency transit stop',
  'Neighborhood wine bar',
  'New mixed-use development',
];

const AGENTS = [
  {
    name: 'Camila Reyes',
    title: 'Principal broker',
    avatar: 'https://i.pravatar.cc/160?img=12',
    responseTime: 'Usually replies in 14 min',
  },
  {
    name: 'Noah Patel',
    title: 'Listing strategist',
    avatar: 'https://i.pravatar.cc/160?img=15',
    responseTime: 'Usually replies in 21 min',
  },
  {
    name: 'Mia Thompson',
    title: 'Neighborhood specialist',
    avatar: 'https://i.pravatar.cc/160?img=32',
    responseTime: 'Usually replies in 18 min',
  },
  {
    name: 'Arjun Mehta',
    title: 'Investor concierge',
    avatar: 'https://i.pravatar.cc/160?img=51',
    responseTime: 'Usually replies in 11 min',
  },
];

let properties = Array.from({ length: 288 }, (_, index) => buildProperty(index));
let savedPropertyIds = new Set(properties.slice(2, 14).map((property) => property.id));
let managedListings = properties.slice(0, 14).map((property, index) => buildManagedListing(property, index));

function buildProperty(index: number): PropertyDetail {
  const neighborhood = AUSTIN_NEIGHBORHOODS[index % AUSTIN_NEIGHBORHOODS.length];
  const propertyType = PROPERTY_TYPES[index % PROPERTY_TYPES.length];
  const beds = [2, 2, 3, 3, 4, 4, 5][index % 7];
  const baths = Math.max(2, beds - (index % 3 === 0 ? 1 : 0));
  const areaSqFt = 980 + beds * 340 + (index % 4) * 120;
  const price =
    neighborhood.basePrice +
    beds * 72_000 +
    (propertyType === 'Condo' || propertyType === 'Loft' ? -85_000 : 0) +
    (index % 5) * 22_500;
  const status: PropertyStatus =
    index % 7 === 0 ? 'New This Week' : index % 6 === 0 ? 'Price Cut' : index % 9 === 0 ? 'Pending' : 'For Sale';
  const id = `prop-${index + 1}`;
  const coverImage = HOME_IMAGE_SET[index % HOME_IMAGE_SET.length];
  const gallery = [
    coverImage,
    HOME_IMAGE_SET[(index + 3) % HOME_IMAGE_SET.length],
    HOME_IMAGE_SET[(index + 5) % HOME_IMAGE_SET.length],
  ];
  const leadVerb = faker.helpers.arrayElement(['Sunlit', 'Architectural', 'Terrace-front', 'Design-led', 'Investor-ready']);
  const title = `${leadVerb} ${beds}-bed ${propertyType.toLowerCase()} in ${neighborhood.name}`;
  const description = `${faker.company.catchPhrase()} with ${faker.helpers.arrayElement([
    'hotel-style details',
    'quiet courtyard access',
    'clean-lined interiors',
    'flexible work-from-home zones',
  ])}.`;
  const listedAt = new Date(2026, 2, 2 + index).toISOString();

  return {
    id,
    title,
    address: `${1300 + index * 7} ${neighborhood.street}, Austin, TX`,
    neighborhood: neighborhood.name,
    city: 'Austin',
    propertyType,
    status,
    price,
    beds,
    baths,
    areaSqFt,
    coverImage,
    gallery,
    badges: [
      status,
      propertyType,
      index % 4 === 0 ? 'Investor Watch' : 'Design Pick',
    ],
    description,
    daysOnMarket: 3 + ((index * 2) % 25),
    listedAt,
    mapPoint: {
      x: neighborhood.mapPoint.x + ((index * 7) % 13) - 6,
      y: neighborhood.mapPoint.y + ((index * 5) % 15) - 7,
    },
    saveCount: 18 + index * 3,
    views: 420 + index * 38,
    enquiries: 5 + (index % 9),
    yieldEstimate: Number((4.1 + (index % 5) * 0.33).toFixed(1)),
    monthlyEstimate: Math.round(price * 0.0056),
    walkScore: 64 + ((index * 4) % 30),
    schoolScore: 78 + ((index * 3) % 19),
    openHouseSlot: index % 3 === 0 ? `Sun ${1 + (index % 5)}:00 PM` : null,
    annualTax: Math.round(price * 0.0122),
    hoa: propertyType === 'Condo' || propertyType === 'Loft' ? 340 + (index % 4) * 55 : 0,
    commuteMinutes: 8 + ((index * 3) % 18),
    features: faker.helpers.arrayElements(FEATURE_POOL, 5),
    nearby: faker.helpers.arrayElements(NEARBY_POOL, 4),
    agent: AGENTS[index % AGENTS.length],
  };
}

function buildManagedListing(property: PropertyDetail, index: number): ManagedListing {
  const stage: ListingStage = LISTING_STAGES[index % LISTING_STAGES.length];

  return {
    id: property.id,
    title: property.title,
    neighborhood: property.neighborhood,
    coverImage: property.coverImage,
    price: property.price,
    stage,
    lastUpdated: new Date(2026, 3, 2 + index).toISOString(),
    leads: 12 + index * 4,
    saves: property.saveCount,
    completion: 72 + ((index * 6) % 24),
    propertyType: property.propertyType,
  };
}

function toSummary(property: PropertyDetail): PropertySummary {
  return {
    id: property.id,
    title: property.title,
    address: property.address,
    neighborhood: property.neighborhood,
    city: property.city,
    propertyType: property.propertyType,
    status: property.status,
    price: property.price,
    beds: property.beds,
    baths: property.baths,
    areaSqFt: property.areaSqFt,
    coverImage: property.coverImage,
    badges: property.badges,
    description: property.description,
    daysOnMarket: property.daysOnMarket,
    listedAt: property.listedAt,
    mapPoint: property.mapPoint,
    saveCount: property.saveCount,
    views: property.views,
    enquiries: property.enquiries,
    yieldEstimate: property.yieldEstimate,
    monthlyEstimate: property.monthlyEstimate,
    walkScore: property.walkScore,
    schoolScore: property.schoolScore,
    openHouseSlot: property.openHouseSlot,
  };
}

function matchesSearch(property: PropertyDetail, filters: SearchFilters): boolean {
  const searchText = filters.query.trim().toLowerCase();
  const typeFilter = filters.propertyTypes.length === 0 || filters.propertyTypes.includes(property.propertyType);
  const textMatch =
    searchText.length === 0 ||
    `${property.title} ${property.neighborhood} ${property.address}`.toLowerCase().includes(searchText);

  return (
    textMatch &&
    typeFilter &&
    property.price <= filters.maxPrice &&
    property.beds >= filters.beds &&
    property.baths >= filters.baths &&
    (!filters.onlyOpenHouse || Boolean(property.openHouseSlot))
  );
}

function sortProperties(items: PropertyDetail[], sort: SearchSort): PropertyDetail[] {
  const sorted = [...items];

  switch (sort) {
    case 'price-desc':
      return sorted.sort((left, right) => right.price - left.price);
    case 'price-asc':
      return sorted.sort((left, right) => left.price - right.price);
    case 'newest':
      return sorted.sort((left, right) => +new Date(right.listedAt) - +new Date(left.listedAt));
    case 'yield':
      return sorted.sort((left, right) => right.yieldEstimate - left.yieldEstimate);
    case 'recommended':
    default:
      return sorted.sort(
        (left, right) =>
          right.enquiries + right.saveCount / 3 - right.daysOnMarket -
          (left.enquiries + left.saveCount / 3 - left.daysOnMarket),
      );
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function buildFilterMetadata(items: PropertyDetail[], filters: SearchFilters): SearchResponse['filterMetadata'] {
  const propertyTypeCounts = PROPERTY_TYPES.map((type) => ({
    type,
    count: items.filter((item) => item.propertyType === type).length,
  }));
  const prices = items.map((item) => item.price);

  return {
    applied: filters,
    priceRange: {
      min: prices.length > 0 ? Math.min(...prices) : 0,
      max: prices.length > 0 ? Math.max(...prices) : 0,
    },
    propertyTypeCounts,
  };
}

function summarizeNeighborhoods(items: PropertyDetail[]): NeighborhoodSnapshot[] {
  const buckets = new Map<string, PropertyDetail[]>();

  for (const item of items) {
    const bucket = buckets.get(item.neighborhood) ?? [];
    bucket.push(item);
    buckets.set(item.neighborhood, bucket);
  }

  return [...buckets.entries()]
    .map(([name, bucket]) => ({
      name,
      avgPrice: Math.round(bucket.reduce((sum, item) => sum + item.price, 0) / bucket.length),
      activeListings: bucket.length,
      hottestStreet:
        AUSTIN_NEIGHBORHOODS.find((neighborhood) => neighborhood.name === name)?.street ?? 'Main Street',
    }))
    .sort((left, right) => right.activeListings - left.activeListings)
    .slice(0, 4);
}

function deriveNeighborhoodPerformance(): NeighborhoodPerformance[] {
  return summarizeNeighborhoods(properties)
    .map((neighborhood) => ({
      name: neighborhood.name,
      avgPrice: neighborhood.avgPrice,
      activeListings: neighborhood.activeListings,
      avgYield: Number(
        (
          properties
            .filter((property) => property.neighborhood === neighborhood.name)
            .reduce((sum, property) => sum + property.yieldEstimate, 0) / neighborhood.activeListings
        ).toFixed(1),
      ),
      watchlist: faker.helpers.arrayElement([
        'Luxury demand lifting',
        'Investor interest rising',
        'Pricing power stable',
        'Inventory moving fast',
      ]),
    }))
    .sort((left, right) => right.avgYield - left.avgYield);
}

function makeTrend(): TrendPoint[] {
  return [
    { label: 'Nov', views: 8600, leads: 48 },
    { label: 'Dec', views: 9050, leads: 53 },
    { label: 'Jan', views: 9900, leads: 58 },
    { label: 'Feb', views: 10_450, leads: 62 },
    { label: 'Mar', views: 11_380, leads: 71 },
    { label: 'Apr', views: 12_140, leads: 79 },
  ];
}

function makeMetrics(): DashboardMetric[] {
  const activeManaged = managedListings.filter((listing) => listing.stage === 'active').length;
  const reviewManaged = managedListings.filter((listing) => listing.stage === 'review').length;
  const averageLeadVelocity = Math.round(
    managedListings.reduce((sum, listing) => sum + listing.leads, 0) / managedListings.length,
  );

  return [
    {
      label: 'Active listing value',
      value: `$${(managedListings.reduce((sum, listing) => sum + listing.price, 0) / 1_000_000).toFixed(1)}M`,
      delta: '+8.4%',
      hint: `${activeManaged} listings live`,
      tone: 'accent',
    },
    {
      label: 'Lead velocity',
      value: `${averageLeadVelocity}/wk`,
      delta: '+14 leads',
      hint: 'Across active inventory',
      tone: 'secondary',
    },
    {
      label: 'Review queue',
      value: `${reviewManaged}`,
      delta: '2 due today',
      hint: 'Items waiting on QA',
      tone: 'neutral',
    },
    {
      label: 'Saved search growth',
      value: '+19%',
      delta: '+42 subscribers',
      hint: 'Month-over-month',
      tone: 'accent',
    },
  ];
}

function buildPropertyFromDraft(payload: ListingDraftPayload, propertyId: string): PropertyDetail {
  const neighborhood =
    AUSTIN_NEIGHBORHOODS.find((item) => item.name === payload.neighborhood) ?? AUSTIN_NEIGHBORHOODS[0];
  const image = HOME_IMAGE_SET[(properties.length + managedListings.length) % HOME_IMAGE_SET.length];

  return {
    id: propertyId,
    title: payload.title,
    address: `${faker.number.int({ min: 1100, max: 2900 })} ${neighborhood.street}, Austin, TX`,
    neighborhood: neighborhood.name,
    city: 'Austin',
    propertyType: payload.propertyType,
    status: payload.stage === 'draft' ? 'For Sale' : 'New This Week',
    price: payload.price,
    beds: payload.beds,
    baths: payload.baths,
    areaSqFt: payload.areaSqFt,
    coverImage: image,
    gallery: [image, HOME_IMAGE_SET[1], HOME_IMAGE_SET[4]],
    badges: [payload.stage === 'draft' ? 'Draft Ready' : 'Launch This Week', payload.propertyType, 'Team Pick'],
    description: payload.description,
    daysOnMarket: 1,
    listedAt: new Date().toISOString(),
    mapPoint: {
      x: neighborhood.mapPoint.x + faker.number.int({ min: -5, max: 5 }),
      y: neighborhood.mapPoint.y + faker.number.int({ min: -5, max: 5 }),
    },
    saveCount: faker.number.int({ min: 10, max: 26 }),
    views: faker.number.int({ min: 180, max: 420 }),
    enquiries: faker.number.int({ min: 4, max: 11 }),
    yieldEstimate: Number(faker.number.float({ min: 4.0, max: 5.6, fractionDigits: 1 }).toFixed(1)),
    monthlyEstimate: Math.round(payload.price * 0.0054),
    walkScore: faker.number.int({ min: 70, max: 92 }),
    schoolScore: faker.number.int({ min: 80, max: 94 }),
    openHouseSlot: 'Sat 12:00 PM',
    annualTax: Math.round(payload.price * 0.012),
    hoa: payload.propertyType === 'Condo' || payload.propertyType === 'Loft' ? 360 : 0,
    commuteMinutes: faker.number.int({ min: 8, max: 22 }),
    features: faker.helpers.arrayElements(FEATURE_POOL, 5),
    nearby: faker.helpers.arrayElements(NEARBY_POOL, 4),
    agent: faker.helpers.arrayElement(AGENTS),
  };
}

export function searchProperties(
  filters: SearchFilters = DEFAULT_SEARCH_FILTERS,
  pagination: { page?: number; pageSize?: number } = {},
): SearchResponse {
  const normalizedFilters: SearchFilters = {
    ...DEFAULT_SEARCH_FILTERS,
    ...filters,
    propertyTypes: filters.propertyTypes.filter((type) => PROPERTY_TYPES.includes(type)),
    sort: SEARCH_SORTS.includes(filters.sort) ? filters.sort : DEFAULT_SEARCH_FILTERS.sort,
  };
  const filtered = sortProperties(
    properties.filter((property) => matchesSearch(property, normalizedFilters)),
    normalizedFilters.sort,
  );
  const total = filtered.length;
  const averagePrice =
    total > 0 ? Math.round(filtered.reduce((sum, property) => sum + property.price, 0) / total) : 0;
  const pageSize = clamp(
    pagination.pageSize ?? DEFAULT_SEARCH_PAGE_SIZE,
    DEFAULT_SEARCH_PAGE_SIZE,
    MAX_SEARCH_PAGE_SIZE,
  );
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = clamp(pagination.page ?? 1, 1, totalPages);
  const startIndex = total === 0 ? 0 : (page - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, total);
  const pageItems = filtered.slice(startIndex, endIndex);

  return {
    items: pageItems.map(toSummary),
    total,
    averagePrice,
    marketPulse: {
      medianDays:
        total > 0 ? Math.round(filtered.reduce((sum, property) => sum + property.daysOnMarket, 0) / total) : 0,
      newThisWeek: filtered.filter((property) => property.status === 'New This Week').length,
      investorYield:
        total > 0
          ? Number((filtered.reduce((sum, property) => sum + property.yieldEstimate, 0) / total).toFixed(1))
          : 0,
    },
    neighborhoods: summarizeNeighborhoods(filtered),
    pagination: {
      page,
      pageSize,
      total,
      totalPages,
      from: total === 0 ? 0 : startIndex + 1,
      to: endIndex,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
    filterMetadata: buildFilterMetadata(filtered, normalizedFilters),
  };
}

export function getPropertyDetail(id: string): PropertyDetail | undefined {
  return properties.find((property) => property.id === id);
}

export function getSavedProperties(): PropertySummary[] {
  return properties.filter((property) => savedPropertyIds.has(property.id)).map(toSummary);
}

export function saveProperty(id: string): PropertySummary | undefined {
  const property = getPropertyDetail(id);

  if (!property) {
    return undefined;
  }

  savedPropertyIds = new Set(savedPropertyIds).add(id);
  return toSummary(property);
}

export function removeSavedProperty(id: string): boolean {
  const next = new Set(savedPropertyIds);
  const existed = next.delete(id);
  savedPropertyIds = next;
  return existed;
}

export function getManagedListings(): ManagedListing[] {
  return [...managedListings].sort(
    (left, right) => +new Date(right.lastUpdated) - +new Date(left.lastUpdated),
  );
}

export function getManagedListing(id: string): ManagedListing | undefined {
  return managedListings.find((listing) => listing.id === id);
}

export function upsertManagedListing(payload: ListingDraftPayload, id?: string): ManagedListing {
  const propertyId = id ?? `prop-${properties.length + 1}`;
  const nextProperty = buildPropertyFromDraft(payload, propertyId);
  const listing: ManagedListing = {
    id: propertyId,
    title: payload.title,
    neighborhood: payload.neighborhood,
    coverImage: nextProperty.coverImage,
    price: payload.price,
    stage: payload.stage,
    lastUpdated: new Date().toISOString(),
    leads: faker.number.int({ min: 6, max: 18 }),
    saves: nextProperty.saveCount,
    completion: payload.stage === 'draft' ? 74 : 92,
    propertyType: payload.propertyType,
  };

  const propertyIndex = properties.findIndex((property) => property.id === propertyId);
  if (propertyIndex >= 0) {
    properties = [
      ...properties.slice(0, propertyIndex),
      nextProperty,
      ...properties.slice(propertyIndex + 1),
    ];
  } else {
    properties = [nextProperty, ...properties];
  }

  const listingIndex = managedListings.findIndex((item) => item.id === propertyId);
  if (listingIndex >= 0) {
    managedListings = [
      ...managedListings.slice(0, listingIndex),
      listing,
      ...managedListings.slice(listingIndex + 1),
    ];
  } else {
    managedListings = [listing, ...managedListings];
  }

  return listing;
}

export function getDashboardOverview(): DashboardOverview {
  const pipeline = [
    {
      label: 'Active',
      count: managedListings.filter((listing) => listing.stage === 'active').length,
      tone: 'accent',
    },
    {
      label: 'Needs review',
      count: managedListings.filter((listing) => listing.stage === 'review').length,
      tone: 'secondary',
    },
    {
      label: 'Drafts',
      count: managedListings.filter((listing) => listing.stage === 'draft').length,
      tone: 'neutral',
    },
  ] satisfies DashboardOverview['pipeline'];

  return {
    metrics: makeMetrics(),
    trend: makeTrend(),
    pipeline,
    neighborhoods: deriveNeighborhoodPerformance(),
    highlights: [
      'Downtown conversion is outperforming the portfolio by 12%.',
      'Searches filtered to open houses are up 19% this month.',
      'Price-cut inventory is still attracting strong save-to-tour intent.',
    ],
  };
}
