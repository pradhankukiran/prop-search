import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { DashboardPage } from './dashboard-page';
import type { DashboardOverview } from '../../core/data/models';

const MOCK_OVERVIEW: DashboardOverview = {
  metrics: [
    { label: 'Value', value: '$12M', delta: '+5%', hint: '10 live', tone: 'accent' },
  ],
  trend: [
    { label: 'Jan', views: 9000, leads: 50 },
    { label: 'Feb', views: 10000, leads: 60 },
  ],
  pipeline: [{ label: 'Active', count: 5, tone: 'accent' }],
  neighborhoods: [
    { name: 'Downtown', avgPrice: 900_000, activeListings: 12, avgYield: 4.5, watchlist: 'Rising' },
  ],
  highlights: ['Test highlight'],
};

describe('DashboardPage', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('shows loading state before data arrives', () => {
    const fixture = TestBed.createComponent(DashboardPage);
    fixture.detectChanges();

    expect(fixture.componentInstance['loading']()).toBe(true);
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.animate-pulse').length).toBeGreaterThan(0);

    http.expectOne('/api/dashboard/overview').flush(MOCK_OVERVIEW);
  });

  it('renders metrics after data loads', async () => {
    const fixture = TestBed.createComponent(DashboardPage);
    fixture.detectChanges();

    http.expectOne('/api/dashboard/overview').flush(MOCK_OVERVIEW);
    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Value');
    expect(el.textContent).toContain('$12M');
  });

  it('computes SVG polyline points from trend data', async () => {
    const fixture = TestBed.createComponent(DashboardPage);
    fixture.detectChanges();

    http.expectOne('/api/dashboard/overview').flush(MOCK_OVERVIEW);
    await fixture.whenStable();
    fixture.detectChanges();

    const polyline = fixture.componentInstance['viewsPolyline']();
    expect(polyline).toContain(',');
    expect(polyline.split(' ').length).toBe(MOCK_OVERVIEW.trend.length);
  });
});
