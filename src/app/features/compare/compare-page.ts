import { CurrencyPipe, DecimalPipe, NgOptimizedImage } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CompareStore } from '../../core/services/compare-store';

@Component({
  selector: 'app-compare-page',
  imports: [CurrencyPipe, DecimalPipe, NgOptimizedImage, RouterLink],
  template: `
    <section class="page-shell">
      <div class="hero-panel overflow-hidden px-6 py-6 md:px-8 md:py-8">
        <div class="flex flex-wrap items-start justify-between gap-6">
          <div class="max-w-3xl">
            <p class="eyebrow">Property comparison</p>
            <h1 class="mt-4 font-display text-[clamp(3rem,6vw,5rem)] leading-[0.92] tracking-tight text-[var(--ink)]">
              Side-by-side intelligence for shortlisted properties.
            </h1>
            <p class="mt-5 max-w-2xl text-base leading-7 text-[color-mix(in_srgb,var(--ink)_74%,white)]">
              Select up to 3 properties from the search results, then compare pricing, specs, and market signals.
            </p>
          </div>
          <div class="flex gap-3">
            <button type="button" class="btn-secondary" (click)="store.clear()" [disabled]="store.count() === 0">Clear all</button>
            <a class="btn-primary" routerLink="/search">Add from search</a>
          </div>
        </div>
      </div>

      @if (store.count() === 0) {
        <div class="mt-6 glass-panel p-8 text-center">
          <p class="eyebrow">Nothing to compare</p>
          <p class="mt-3 font-display text-[2rem] text-[var(--ink)]">Select properties from search to get started.</p>
          <a class="btn-primary mt-6" routerLink="/search">Go to search</a>
        </div>
      } @else {
        <div class="mt-6" [style.grid-template-columns]="'repeat(' + store.count() + ', minmax(0, 1fr))'" style="display: grid; gap: 1rem;">
          @for (property of store.items(); track property.id) {
            <article class="glass-panel overflow-hidden">
              <img class="h-[200px] w-full object-cover" [ngSrc]="property.coverImage" [alt]="property.title" width="400" height="200" />
              <div class="p-5">
                <div class="flex items-start justify-between gap-3">
                  <div>
                    <p class="eyebrow">{{ property.neighborhood }}</p>
                    <h2 class="mt-2 font-display text-[1.85rem] leading-none text-[var(--ink)]">{{ property.title }}</h2>
                  </div>
                  <button
                    type="button"
                    class="btn-secondary"
                    aria-label="Remove from comparison"
                    (click)="store.toggle(property)"
                  >
                    Remove
                  </button>
                </div>

                <p class="mt-3 text-sm text-[var(--muted)]">{{ property.address }}</p>

                <div class="mt-5 space-y-3">
                  @for (row of comparisonRows; track row.label) {
                    <div class="flex items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
                      <span class="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-[var(--muted)]">{{ row.label }}</span>
                      <span class="text-base font-semibold text-[var(--ink)]">{{ row.value(property) }}</span>
                    </div>
                  }
                </div>

                <div class="mt-5 flex flex-wrap gap-2">
                  @for (badge of property.badges; track badge) {
                    <span class="filter-pill filter-pill-active !cursor-default">{{ badge }}</span>
                  }
                </div>

                <div class="mt-5">
                  <a class="btn-primary w-full justify-center" [routerLink]="['/listing', property.id]">View full detail</a>
                </div>
              </div>
            </article>
          }
        </div>
      }
    </section>
  `,
})
export class ComparePage {
  protected readonly store = inject(CompareStore);

  protected readonly comparisonRows = [
    { label: 'Price', value: (p: { price: number }) => '$' + p.price.toLocaleString() },
    { label: 'Beds', value: (p: { beds: number }) => String(p.beds) },
    { label: 'Baths', value: (p: { baths: number }) => String(p.baths) },
    { label: 'Area', value: (p: { areaSqFt: number }) => p.areaSqFt.toLocaleString() + ' sqft' },
    { label: 'Yield', value: (p: { yieldEstimate: number }) => p.yieldEstimate + '%' },
    { label: 'Walk Score', value: (p: { walkScore: number }) => String(p.walkScore) },
    { label: 'School Score', value: (p: { schoolScore: number }) => String(p.schoolScore) },
    { label: 'Days on Market', value: (p: { daysOnMarket: number }) => String(p.daysOnMarket) },
    { label: 'Monthly Est.', value: (p: { monthlyEstimate: number }) => '$' + p.monthlyEstimate.toLocaleString() },
    { label: 'Status', value: (p: { status: string }) => p.status },
  ];
}
