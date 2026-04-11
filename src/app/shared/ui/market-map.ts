import { CurrencyPipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import type { PropertySummary } from '../../core/data/models';

@Component({
  selector: 'app-market-map',
  imports: [CurrencyPipe],
  template: `
    <section class="glass-panel overflow-hidden p-5">
      <div class="flex items-center justify-between gap-3">
        <div>
          <p class="eyebrow">Interactive Map</p>
          <h2 class="mt-2 font-display text-[2rem] leading-none text-[var(--ink)]">Market pulse</h2>
        </div>
        <span class="stat-chip">{{ properties().length }} markers</span>
      </div>

      <div class="map-surface relative mt-5 h-[420px] overflow-hidden border border-[var(--line)] bg-[#f3f4f6]" role="region" aria-label="Property market map">
        <div class="map-grid absolute inset-0 opacity-50"></div>

        @for (property of properties(); track property.id) {
          <button
            type="button"
            class="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2 text-left"
            [style.left.%]="property.mapPoint.x"
            [style.top.%]="property.mapPoint.y"
            [attr.aria-label]="property.title + ' — ' + (property.price | currency: 'USD' : 'symbol' : '1.0-0')"
            [attr.aria-pressed]="property.id === selectedId()"
            (click)="propertySelected.emit(property.id)"
          >
            <span
              class="flex h-4 w-4 items-center justify-center border-2 border-black transition"
              [class.scale-125]="property.id === selectedId()"
              [class.bg-[var(--ink)]]="property.id === selectedId()"
              [class.bg-white]="property.id !== selectedId()"
            ></span>
            @if (property.id === selectedId()) {
              <span class="border border-black bg-black px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-white">
                {{ property.price | currency: 'USD' : 'symbol' : '1.0-0' }}
              </span>
            }
          </button>
        }

        @if (selectedProperty(); as property) {
          <div class="absolute bottom-4 left-4 right-4 border border-[var(--line)] bg-white p-4">
            <div class="flex items-start justify-between gap-4">
              <div>
                <p class="eyebrow">{{ property.neighborhood }}</p>
                <p class="mt-2 font-display text-[1.7rem] leading-none text-[var(--ink)]">{{ property.title }}</p>
                <p class="mt-2 text-sm text-[var(--muted)]">{{ property.address }}</p>
              </div>
              <span class="stat-chip">{{ property.daysOnMarket }} DOM</span>
            </div>
            <div class="mt-4 grid grid-cols-3 gap-3 text-sm text-[var(--muted)]">
              <div>
                <p class="text-[0.68rem] uppercase tracking-[0.22em]">Yield</p>
                <p class="mt-1 font-semibold text-[var(--ink)]">{{ property.yieldEstimate }}%</p>
              </div>
              <div>
                <p class="text-[0.68rem] uppercase tracking-[0.22em]">Walk score</p>
                <p class="mt-1 font-semibold text-[var(--ink)]">{{ property.walkScore }}</p>
              </div>
              <div>
                <p class="text-[0.68rem] uppercase tracking-[0.22em]">School score</p>
                <p class="mt-1 font-semibold text-[var(--ink)]">{{ property.schoolScore }}</p>
              </div>
            </div>
          </div>
        }
      </div>
    </section>
  `,
})
export class MarketMap {
  readonly properties = input.required<PropertySummary[]>();
  readonly selectedId = input('');
  readonly propertySelected = output<string>();

  protected readonly selectedProperty = computed(() =>
    this.properties().find((property) => property.id === this.selectedId()),
  );
}
