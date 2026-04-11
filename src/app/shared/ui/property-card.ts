import { CurrencyPipe, DecimalPipe, NgOptimizedImage } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { PropertySummary } from '../../core/data/models';

@Component({
  selector: 'app-property-card',
  imports: [CurrencyPipe, DecimalPipe, NgOptimizedImage, RouterLink],
  template: `
    <article
      class="group h-[224px] overflow-hidden border bg-white transition duration-200"
      [class.border-[var(--accent)]]="selected()"
      [class.shadow-[0_28px_60px_rgba(26,35,32,0.14)]]="selected()"
      [class.border-white/70]="!selected()"
      [class.hover:-translate-y-0.5]="!selected()"
      [class.hover:shadow-[0_8px_18px_rgba(0,0,0,0.05)]]="!selected()"
    >
      <div class="grid h-full md:grid-cols-[240px_minmax(0,1fr)]">
        <button
          type="button"
          class="relative h-full overflow-hidden text-left"
          [attr.aria-label]="'View ' + property().title + ' on map'"
          (click)="selectProperty.emit(property().id)"
        >
          <img
            class="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            [ngSrc]="property().coverImage"
            [alt]="property().title"
            fill
          />
          <div class="absolute inset-x-0 bottom-0 h-24 bg-black/50"></div>
          <div class="absolute left-4 top-4 flex flex-wrap gap-2">
            @for (badge of property().badges.slice(0, 2); track badge) {
              <span class="border border-[var(--line)] bg-white px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[var(--ink)]">
                {{ badge }}
              </span>
            }
          </div>
          <div class="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-white">
            <div>
              <p class="text-xs uppercase tracking-[0.22em] text-white/76">{{ property().neighborhood }}</p>
              <p class="mt-1 text-sm font-semibold">{{ property().openHouseSlot ?? 'Private tours available' }}</p>
            </div>
            <span class="border border-white/25 bg-black px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]">
              {{ property().daysOnMarket }}d
            </span>
          </div>
        </button>

        <div class="flex h-full flex-col px-5 py-5">
          <div class="flex items-start justify-between gap-3">
            <div>
              <a
                class="font-display text-[1.7rem] leading-none text-[var(--ink)] transition hover:text-[var(--accent)]"
                [routerLink]="['/listing', property().id]"
              >
                {{ property().title }}
              </a>
              <p class="mt-2 text-sm text-[var(--muted)]">{{ property().address }}</p>
            </div>
            <button
              type="button"
              class="border border-[var(--line)] px-3 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              [attr.aria-label]="isSaved() ? 'Remove ' + property().title + ' from saved' : 'Save ' + property().title"
              [attr.aria-pressed]="isSaved()"
              (click)="toggleSaved.emit(property())"
            >
              @if (saving()) {
                ...
              } @else {
                {{ isSaved() ? 'Saved' : 'Save' }}
              }
            </button>
          </div>

          <div class="mt-4 flex flex-wrap gap-2 text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
            <span class="stat-chip">{{ property().beds }} bd</span>
            <span class="stat-chip">{{ property().baths }} ba</span>
            <span class="stat-chip">{{ property().areaSqFt | number }} sqft</span>
            <span class="stat-chip">{{ property().propertyType }}</span>
          </div>

          <p class="mt-4 line-clamp-2 text-sm leading-6 text-[color-mix(in_srgb,var(--ink)_72%,white)]">
            {{ property().description }}
          </p>

          <div class="mt-auto flex items-end justify-between gap-3 pt-4">
            <div>
              <p class="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-[var(--muted)]">
                Ask
              </p>
              <p class="mt-1 text-2xl font-semibold tracking-tight text-[var(--ink)]">
                {{ property().price | currency: 'USD' : 'symbol' : '1.0-0' }}
              </p>
            </div>
            <div class="flex items-end gap-3">
              <button
                type="button"
                class="border border-[var(--line)] px-3 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--muted)] transition hover:border-[var(--ink)] hover:text-[var(--ink)]"
                [attr.aria-label]="'Quick view ' + property().title"
                (click)="quickView.emit(property())"
              >
                Quick view
              </button>
              <button
                type="button"
                class="border px-3 py-2 text-xs font-semibold uppercase tracking-[0.22em] transition"
                [class.border-[var(--ink)]]="comparing()"
                [class.bg-[var(--ink)]]="comparing()"
                [class.text-white]="comparing()"
                [class.border-[var(--line)]]="!comparing()"
                [class.text-[var(--muted)]]="!comparing()"
                [class.hover:border-[var(--ink)]]="!comparing()"
                [class.hover:text-[var(--ink)]]="!comparing()"
                [attr.aria-label]="comparing() ? 'Remove ' + property().title + ' from comparison' : 'Compare ' + property().title"
                [attr.aria-pressed]="comparing()"
                (click)="toggleCompare.emit(property())"
              >
                {{ comparing() ? 'Comparing' : 'Compare' }}
              </button>
              <div class="grid grid-cols-2 gap-3 text-right text-sm text-[var(--muted)]">
                <div>
                  <p class="text-[0.68rem] uppercase tracking-[0.22em]">Yield</p>
                  <p class="mt-1 font-semibold text-[var(--ink)]">{{ property().yieldEstimate }}%</p>
                </div>
                <div>
                  <p class="text-[0.68rem] uppercase tracking-[0.22em]">Saves</p>
                  <p class="mt-1 font-semibold text-[var(--ink)]">{{ property().saveCount }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  `,
})
export class PropertyCard {
  readonly property = input.required<PropertySummary>();
  readonly isSaved = input(false);
  readonly saving = input(false);
  readonly selected = input(false);

  readonly comparing = input(false);

  readonly selectProperty = output<string>();
  readonly toggleSaved = output<PropertySummary>();
  readonly quickView = output<PropertySummary>();
  readonly toggleCompare = output<PropertySummary>();
}
