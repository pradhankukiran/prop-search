import { CurrencyPipe, DatePipe, DecimalPipe, NgOptimizedImage } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import type { PropertyDetail } from '../../core/data/models';
import { SavedPropertyStore } from '../../core/services/saved-property-store';

@Component({
  selector: 'app-listing-page',
  imports: [CurrencyPipe, DatePipe, DecimalPipe, NgOptimizedImage, RouterLink],
  template: `
    <section class="page-shell">
      @if (property(); as property) {
        <div class="hero-panel overflow-hidden">
          <div class="grid gap-0 xl:grid-cols-[minmax(0,1.15fr)_460px]">
            <div class="relative min-h-[460px] overflow-hidden">
              <img class="h-full w-full object-cover" [ngSrc]="property.coverImage" [alt]="property.title" fill priority />
              <div class="absolute inset-x-0 bottom-0 h-40 bg-black/45"></div>
              <div class="absolute left-6 top-6 flex flex-wrap gap-2">
                @for (badge of property.badges; track badge) {
                  <span class="border border-[var(--line)] bg-white px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[var(--ink)]">
                    {{ badge }}
                  </span>
                }
              </div>
              <div class="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4 text-white">
                <div>
                  <p class="eyebrow text-white/70">{{ property.neighborhood }}, {{ property.city }}</p>
                  <h1 class="mt-3 font-display text-[clamp(2.4rem,5vw,4.6rem)] leading-[0.92] tracking-tight">
                    {{ property.title }}
                  </h1>
                </div>
                <button type="button" class="btn-secondary !border-white/30 !text-white hover:!bg-white/20" [attr.aria-pressed]="savedStore.isSaved(property.id)" [attr.aria-label]="savedStore.isSaved(property.id) ? 'Remove ' + property.title + ' from saved' : 'Save ' + property.title" (click)="savedStore.toggle(property)">
                  {{ savedStore.isSaved(property.id) ? 'Saved' : 'Save listing' }}
                </button>
              </div>
            </div>

            <div class="glass-panel m-4 flex flex-col justify-between p-6">
              <div>
                <p class="eyebrow">Listing brief</p>
                <p class="mt-4 text-4xl font-semibold tracking-tight text-[var(--ink)]">
                  {{ property.price | currency: 'USD' : 'symbol' : '1.0-0' }}
                </p>
                <div class="mt-5 flex flex-wrap gap-2 text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
                  <span class="stat-chip">{{ property.beds }} beds</span>
                  <span class="stat-chip">{{ property.baths }} baths</span>
                  <span class="stat-chip">{{ property.areaSqFt | number }} sqft</span>
                  <span class="stat-chip">{{ property.openHouseSlot ?? 'Tours by request' }}</span>
                </div>
                <p class="mt-5 text-sm leading-7 text-[color-mix(in_srgb,var(--ink)_74%,white)]">
                  {{ property.description }}
                </p>
              </div>

              <div class="mt-8 grid gap-3 sm:grid-cols-2">
                <div class="rounded-[22px] border border-[var(--line)] bg-white/70 p-4">
                  <p class="eyebrow">Projected monthly</p>
                  <p class="mt-3 text-2xl font-semibold text-[var(--ink)]">
                    {{ property.monthlyEstimate | currency: 'USD' : 'symbol' : '1.0-0' }}
                  </p>
                </div>
                <div class="rounded-[22px] border border-[var(--line)] bg-white/70 p-4">
                  <p class="eyebrow">Walk + school</p>
                  <p class="mt-3 text-2xl font-semibold text-[var(--ink)]">
                    {{ property.walkScore }} / {{ property.schoolScore }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_400px]">
          <section class="glass-panel p-6">
            <div class="flex items-center justify-between gap-3">
              <div>
                <p class="eyebrow">Property details</p>
                <h2 class="mt-2 font-display text-[2rem] leading-none text-[var(--ink)]">Why this listing stands out</h2>
              </div>
              <span class="stat-chip">{{ property.daysOnMarket }} DOM</span>
            </div>

            <div class="mt-6 grid gap-4 md:grid-cols-3">
              <div class="rounded-[22px] border border-[var(--line)] bg-white/72 p-4">
                <p class="eyebrow">Annual tax</p>
                <p class="mt-3 text-2xl font-semibold text-[var(--ink)]">
                  {{ property.annualTax | currency: 'USD' : 'symbol' : '1.0-0' }}
                </p>
              </div>
              <div class="rounded-[22px] border border-[var(--line)] bg-white/72 p-4">
                <p class="eyebrow">HOA</p>
                <p class="mt-3 text-2xl font-semibold text-[var(--ink)]">
                  {{ property.hoa | currency: 'USD' : 'symbol' : '1.0-0' }}
                </p>
              </div>
              <div class="rounded-[22px] border border-[var(--line)] bg-white/72 p-4">
                <p class="eyebrow">Commute</p>
                <p class="mt-3 text-2xl font-semibold text-[var(--ink)]">{{ property.commuteMinutes }} min</p>
              </div>
            </div>

            <div class="mt-6 grid gap-6 lg:grid-cols-2">
              <div>
                <p class="eyebrow">Included features</p>
                <div class="mt-4 flex flex-wrap gap-2">
                  @for (feature of property.features; track feature) {
                    <span class="filter-pill filter-pill-active !cursor-default">{{ feature }}</span>
                  }
                </div>
              </div>

              <div>
                <p class="eyebrow">Nearby highlights</p>
                <div class="mt-4 space-y-3">
                  @for (place of property.nearby; track place) {
                    <div class="rounded-[22px] border border-[var(--line)] bg-white/72 px-4 py-3 text-sm text-[var(--ink)]">
                      {{ place }}
                    </div>
                  }
                </div>
              </div>
            </div>

            @defer (when property.gallery.length > 0) {
              <div class="mt-6 grid gap-4 md:grid-cols-3">
                @for (image of property.gallery; track image) {
                  <div class="overflow-hidden rounded-[24px]">
                    <img class="h-[200px] w-full object-cover transition duration-500 hover:scale-[1.03]" [ngSrc]="image" [alt]="property.title" width="400" height="200" loading="lazy" />
                  </div>
                }
              </div>
            } @placeholder {
              <div class="mt-6 h-[220px] animate-pulse rounded-[24px] bg-white/60"></div>
            }
          </section>

          <aside class="space-y-6">
            <section class="glass-panel p-5">
              <p class="eyebrow">Listing agent</p>
              <div class="mt-4 flex items-center gap-4">
                <img class="h-16 w-16 rounded-full object-cover" [ngSrc]="property.agent.avatar" [alt]="property.agent.name" width="64" height="64" loading="lazy" />
                <div>
                  <p class="text-lg font-semibold text-[var(--ink)]">{{ property.agent.name }}</p>
                  <p class="text-sm text-[var(--muted)]">{{ property.agent.title }}</p>
                </div>
              </div>
              <p class="mt-5 text-sm leading-6 text-[var(--muted)]">{{ property.agent.responseTime }}</p>
              <button type="button" class="btn-primary mt-5 w-full">Request a showing</button>
            </section>

            <section class="glass-panel p-5">
              <p class="eyebrow">Launch notes</p>
              <div class="mt-4 space-y-3">
                <div class="rounded-[22px] border border-[var(--line)] bg-white/72 px-4 py-4">
                  <p class="text-sm font-semibold text-[var(--ink)]">Listed {{ property.listedAt | date: 'MMM d, y' }}</p>
                  <p class="mt-2 text-sm leading-6 text-[var(--muted)]">
                    Strong intent signals from saves, enquiries, and open-house engagement.
                  </p>
                </div>
                <a class="btn-secondary w-full justify-center" routerLink="/manage/listings">View management board</a>
              </div>
            </section>
          </aside>
        </div>
      } @else if (loading()) {
        <div class="glass-panel h-[560px] animate-pulse"></div>
      } @else if (error()) {
        <div class="glass-panel p-8 text-center">
          <p class="eyebrow">Error</p>
          <p class="mt-3 font-display text-[2rem] text-[var(--ink)]">Something went wrong loading this listing.</p>
          <a class="btn-primary mt-6" routerLink="/search">Back to search</a>
        </div>
      } @else {
        <div class="glass-panel p-8 text-center">
          <p class="eyebrow">Unavailable</p>
          <p class="mt-3 font-display text-[2rem] text-[var(--ink)]">That listing could not be found.</p>
          <a class="btn-primary mt-6" routerLink="/search">Back to search</a>
        </div>
      }
    </section>
  `,
})
export class ListingPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly savedStore = inject(SavedPropertyStore);

  private readonly listingId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id') ?? '')),
    { initialValue: '' },
  );

  private readonly propertyResource = httpResource<PropertyDetail>(() =>
    this.listingId() ? `/api/properties/${this.listingId()}` : undefined,
  );

  protected readonly loading = computed(() => this.propertyResource.isLoading());
  protected readonly property = computed(() => this.propertyResource.value());
  protected readonly error = computed(() => this.propertyResource.error());
}
