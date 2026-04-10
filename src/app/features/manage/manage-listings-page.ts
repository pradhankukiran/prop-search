import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of, tap } from 'rxjs';
import type { ManagedListing } from '../../core/data/models';
import { PropertyApiService } from '../../core/services/property-api.service';

@Component({
  selector: 'app-manage-listings-page',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  template: `
    <section class="page-shell">
      <div class="hero-panel overflow-hidden px-6 py-6 md:px-8 md:py-8">
        <div class="flex flex-wrap items-start justify-between gap-6">
          <div class="max-w-3xl">
            <p class="eyebrow">Listing operations</p>
            <h1 class="mt-4 font-display text-[clamp(3rem,6vw,5rem)] leading-[0.92] tracking-tight text-[var(--ink)]">
              The management layer stays opinionated, typed, and easy to review.
            </h1>
            <p class="mt-5 max-w-2xl text-base leading-7 text-[color-mix(in_srgb,var(--ink)_74%,white)]">
              This screen mimics the asynchronous workflow a senior frontend owner would shape:
              status visibility, edit routing, and a clear path to performance-sensitive dashboards.
            </p>
          </div>
          <a class="btn-primary" routerLink="/manage/listings/new">Create listing</a>
        </div>
      </div>

      <div class="mt-6 grid gap-4 md:grid-cols-3">
        @for (summary of pipelineSummary(); track summary.label) {
          <div class="glass-panel p-5">
            <p class="eyebrow">{{ summary.label }}</p>
            <p class="mt-3 text-3xl font-semibold tracking-tight text-[var(--ink)]">{{ summary.count }}</p>
            <p class="mt-2 text-sm text-[var(--muted)]">{{ summary.note }}</p>
          </div>
        }
      </div>

      @if (loading()) {
        <div class="mt-6 grid gap-4 xl:grid-cols-2">
          @for (placeholder of placeholders; track placeholder) {
            <div class="glass-panel h-[220px] animate-pulse"></div>
          }
        </div>
      } @else {
        <div class="mt-6 grid gap-4 xl:grid-cols-2">
          @for (listing of listings(); track listing.id) {
            <article class="glass-panel overflow-hidden">
              <div class="grid md:grid-cols-[220px_minmax(0,1fr)]">
                <img class="h-full min-h-[220px] w-full object-cover" [src]="listing.coverImage" [alt]="listing.title" />
                <div class="p-5">
                  <div class="flex items-start justify-between gap-4">
                    <div>
                      <p class="eyebrow">{{ listing.neighborhood }}</p>
                      <h2 class="mt-2 font-display text-[1.85rem] leading-none text-[var(--ink)]">{{ listing.title }}</h2>
                      <p class="mt-3 text-sm text-[var(--muted)]">{{ listing.lastUpdated | date: 'MMM d, y' }}</p>
                    </div>
                    <span class="status-pill" [class.status-pill-accent]="listing.stage === 'active'" [class.status-pill-secondary]="listing.stage === 'review'">
                      {{ listing.stage }}
                    </span>
                  </div>

                  <div class="mt-5 grid grid-cols-2 gap-3 text-sm text-[var(--muted)]">
                    <div>
                      <p class="text-[0.68rem] uppercase tracking-[0.22em]">Ask</p>
                      <p class="mt-1 text-lg font-semibold text-[var(--ink)]">
                        {{ listing.price | currency: 'USD' : 'symbol' : '1.0-0' }}
                      </p>
                    </div>
                    <div>
                      <p class="text-[0.68rem] uppercase tracking-[0.22em]">Property type</p>
                      <p class="mt-1 text-lg font-semibold text-[var(--ink)]">{{ listing.propertyType }}</p>
                    </div>
                    <div>
                      <p class="text-[0.68rem] uppercase tracking-[0.22em]">Leads</p>
                      <p class="mt-1 text-lg font-semibold text-[var(--ink)]">{{ listing.leads }}</p>
                    </div>
                    <div>
                      <p class="text-[0.68rem] uppercase tracking-[0.22em]">Saves</p>
                      <p class="mt-1 text-lg font-semibold text-[var(--ink)]">{{ listing.saves }}</p>
                    </div>
                  </div>

                  <div class="mt-5">
                    <div class="flex items-center justify-between gap-4 text-xs uppercase tracking-[0.22em] text-[var(--muted)]">
                      <span>Readiness</span>
                      <span>{{ listing.completion }}%</span>
                    </div>
                    <div class="mt-2 h-2 overflow-hidden bg-[rgba(0,0,0,0.08)]">
                      <div class="h-full bg-black" [style.width.%]="listing.completion"></div>
                    </div>
                  </div>

                  <div class="mt-5 flex flex-wrap gap-3">
                    <a class="btn-primary" [routerLink]="['/manage/listings', listing.id, 'edit']">Edit</a>
                    <a class="btn-secondary" [routerLink]="['/listing', listing.id]">Preview</a>
                  </div>
                </div>
              </div>
            </article>
          }
        </div>
      }
    </section>
  `,
})
export class ManageListingsPage {
  private readonly api = inject(PropertyApiService);

  protected readonly placeholders = [1, 2, 3, 4];
  protected readonly loading = signal(true);
  protected readonly listings = toSignal(
    this.api.getManagedListings().pipe(
      catchError(() => of([] as ManagedListing[])),
      tap(() => this.loading.set(false)),
    ),
    { initialValue: [] as ManagedListing[] },
  );

  protected readonly pipelineSummary = computed(() => {
    const listings = this.listings();
    return [
      {
        label: 'Active',
        count: listings.filter((listing) => listing.stage === 'active').length,
        note: 'Public-facing inventory',
      },
      {
        label: 'Review',
        count: listings.filter((listing) => listing.stage === 'review').length,
        note: 'Waiting on QA and launch sign-off',
      },
      {
        label: 'Draft',
        count: listings.filter((listing) => listing.stage === 'draft').length,
        note: 'Still being assembled by the team',
      },
    ];
  });
}
