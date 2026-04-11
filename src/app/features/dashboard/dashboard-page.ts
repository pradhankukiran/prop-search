import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import type { DashboardOverview } from '../../core/data/models';
import { PropertyApiService } from '../../core/services/property-api.service';

const EMPTY_DASHBOARD: DashboardOverview = {
  metrics: [],
  trend: [],
  pipeline: [],
  neighborhoods: [],
  highlights: [],
};

@Component({
  selector: 'app-dashboard-page',
  imports: [CurrencyPipe, RouterLink],
  template: `
    <section class="page-shell">
      <div class="hero-panel overflow-hidden px-6 py-6 md:px-8 md:py-8">
        <div class="flex flex-wrap items-start justify-between gap-6">
          <div class="max-w-3xl">
            <p class="eyebrow">Frontend ops dashboard</p>
            <h1 class="mt-4 font-display text-[clamp(3rem,6vw,5.2rem)] leading-[0.92] tracking-tight text-[var(--ink)]">
              Portfolio intelligence built to stress data-heavy Angular UI.
            </h1>
            <p class="mt-5 max-w-2xl text-base leading-7 text-[color-mix(in_srgb,var(--ink)_74%,white)]">
              This route pulls dashboard metrics through the same mock contract and renders trends,
              pipeline stages, and market summaries without any Zone.js dependency.
            </p>
          </div>
          <a class="btn-primary" routerLink="/manage/listings/new">Launch a new listing</a>
        </div>
      </div>

      @if (error()) {
        <div class="mt-6 glass-panel p-8 text-center">
          <p class="eyebrow">Error</p>
          <p class="mt-3 font-display text-[2rem] text-[var(--ink)]">Dashboard data could not be loaded.</p>
          <button type="button" class="btn-primary mt-6" (click)="overviewResource.reload()">Retry</button>
        </div>
      } @else if (loading()) {
        <div class="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          @for (placeholder of placeholders; track placeholder) {
            <div class="glass-panel h-[180px] animate-pulse"></div>
          }
        </div>
      } @else {
        <div class="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          @for (metric of overview().metrics; track metric.label) {
            <section class="glass-panel p-5">
              <p class="eyebrow">{{ metric.label }}</p>
              <p class="mt-4 text-4xl font-semibold tracking-tight text-[var(--ink)]">{{ metric.value }}</p>
              <p class="mt-3 text-sm font-semibold" [class.text-[var(--accent)]]="metric.tone === 'accent'" [class.text-[var(--secondary)]]="metric.tone === 'secondary'" [class.text-[var(--ink)]]="metric.tone === 'neutral'">
                {{ metric.delta }}
              </p>
              <p class="mt-2 text-sm leading-6 text-[var(--muted)]">{{ metric.hint }}</p>
            </section>
          }
        </div>

        @defer (on viewport) {
        <div class="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_420px]">
          <section class="glass-panel p-6">
            <div class="flex items-center justify-between gap-4">
              <div>
                <p class="eyebrow">Visibility trend</p>
                <h2 class="mt-2 font-display text-[2rem] leading-none text-[var(--ink)]">Views and leads</h2>
              </div>
              <span class="stat-chip">{{ overview().trend.length }} months</span>
            </div>

            <div class="mt-6 rounded-[28px] border border-[var(--line)] bg-white/70 p-5">
              <svg viewBox="0 0 700 260" class="h-[260px] w-full">
                @for (point of overview().trend; track point.label; let index = $index) {
                  <text [attr.x]="index * 120 + 20" y="240" fill="rgba(44,57,52,0.6)" font-size="12">{{ point.label }}</text>
                }
                <polyline [attr.points]="viewsPolyline()" fill="none" stroke="#000000" stroke-width="6" stroke-linecap="square"></polyline>
                <polyline [attr.points]="leadsPolyline()" fill="none" stroke="#6b7280" stroke-width="4" stroke-linecap="square"></polyline>
              </svg>
            </div>

            <div class="mt-6 grid gap-4 md:grid-cols-3">
              @for (stage of overview().pipeline; track stage.label) {
                <div class="rounded-[24px] border border-[var(--line)] bg-white/72 p-4">
                  <p class="eyebrow">{{ stage.label }}</p>
                  <p class="mt-3 text-3xl font-semibold tracking-tight text-[var(--ink)]">{{ stage.count }}</p>
                </div>
              }
            </div>
          </section>

          <aside class="space-y-6">
            <section class="glass-panel p-5">
              <p class="eyebrow">Market watchlist</p>
              <h2 class="mt-2 font-display text-[2rem] leading-none text-[var(--ink)]">Neighborhood ranking</h2>
              <div class="mt-5 space-y-3">
                @for (neighborhood of overview().neighborhoods; track neighborhood.name) {
                  <div class="rounded-[22px] border border-[var(--line)] bg-white/72 px-4 py-4">
                    <div class="flex items-start justify-between gap-3">
                      <div>
                        <p class="text-base font-semibold text-[var(--ink)]">{{ neighborhood.name }}</p>
                        <p class="mt-1 text-sm text-[var(--muted)]">{{ neighborhood.watchlist }}</p>
                      </div>
                      <span class="stat-chip">{{ neighborhood.activeListings }} live</span>
                    </div>
                    <div class="mt-4 grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p class="text-[0.68rem] uppercase tracking-[0.22em] text-[var(--muted)]">Avg ask</p>
                        <p class="mt-1 font-semibold text-[var(--ink)]">
                          {{ neighborhood.avgPrice | currency: 'USD' : 'symbol' : '1.0-0' }}
                        </p>
                      </div>
                      <div>
                        <p class="text-[0.68rem] uppercase tracking-[0.22em] text-[var(--muted)]">Yield</p>
                        <p class="mt-1 font-semibold text-[var(--ink)]">{{ neighborhood.avgYield }}%</p>
                      </div>
                    </div>
                  </div>
                }
              </div>
            </section>

            <section class="glass-panel p-5">
              <p class="eyebrow">Highlights</p>
              <div class="mt-4 space-y-3">
                @for (highlight of overview().highlights; track highlight) {
                  <div class="rounded-[22px] border border-[var(--line)] bg-white/72 px-4 py-4 text-sm leading-6 text-[var(--ink)]">
                    {{ highlight }}
                  </div>
                }
              </div>
            </section>
          </aside>
        </div>
        } @placeholder {
          <div class="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_420px]">
            <div class="glass-panel h-[480px] animate-pulse"></div>
            <div class="glass-panel h-[480px] animate-pulse"></div>
          </div>
        }
      }
    </section>
  `,
})
export class DashboardPage {
  private readonly api = inject(PropertyApiService);

  protected readonly placeholders = [1, 2, 3, 4];

  protected readonly overviewResource = rxResource({
    stream: () => this.api.getDashboardOverview(),
  });

  protected readonly loading = computed(() => this.overviewResource.isLoading());
  protected readonly error = computed(() => this.overviewResource.error());
  protected readonly overview = computed(() => this.overviewResource.value() ?? EMPTY_DASHBOARD);

  protected readonly viewsPolyline = computed(() => this.buildPolyline('views', 11_500));
  protected readonly leadsPolyline = computed(() => this.buildPolyline('leads', 80));

  private buildPolyline(key: 'views' | 'leads', maxValue: number) {
    if (maxValue === 0) return '';
    return this.overview()
      .trend
      .map((point, index) => {
        const x = index * 120 + 20;
        const y = 220 - (point[key] / maxValue) * 190;
        return `${x},${y}`;
      })
      .join(' ');
  }
}
