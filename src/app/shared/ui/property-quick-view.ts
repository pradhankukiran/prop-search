import { CurrencyPipe, DecimalPipe, NgOptimizedImage } from '@angular/common';
import { Component, inject, Injectable, signal } from '@angular/core';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { RouterLink } from '@angular/router';
import type { PropertySummary } from '../../core/data/models';

@Component({
  selector: 'app-quick-view-panel',
  imports: [CurrencyPipe, DecimalPipe, NgOptimizedImage, RouterLink],
  template: `
    @if (property(); as property) {
      <div class="w-[420px] max-h-[80vh] overflow-y-auto border border-[var(--line)] bg-white p-6 shadow-[0_24px_64px_rgba(0,0,0,0.18)]">
        <div class="flex items-start justify-between gap-4">
          <div>
            <p class="eyebrow">{{ property.neighborhood }}, {{ property.city }}</p>
            <h2 class="mt-2 font-display text-[2rem] leading-none text-[var(--ink)]">{{ property.title }}</h2>
          </div>
          <button type="button" class="btn-secondary" aria-label="Close quick view" (click)="close()">Close</button>
        </div>

        <img class="mt-4 h-[200px] w-full object-cover" [ngSrc]="property.coverImage" [alt]="property.title" width="420" height="200" />

        <div class="mt-4 grid grid-cols-3 gap-3">
          <div class="border border-[var(--line)] bg-white p-3">
            <p class="text-[0.68rem] uppercase tracking-[0.22em] text-[var(--muted)]">Price</p>
            <p class="mt-1 text-lg font-semibold text-[var(--ink)]">{{ property.price | currency: 'USD' : 'symbol' : '1.0-0' }}</p>
          </div>
          <div class="border border-[var(--line)] bg-white p-3">
            <p class="text-[0.68rem] uppercase tracking-[0.22em] text-[var(--muted)]">Beds / Baths</p>
            <p class="mt-1 text-lg font-semibold text-[var(--ink)]">{{ property.beds }} / {{ property.baths }}</p>
          </div>
          <div class="border border-[var(--line)] bg-white p-3">
            <p class="text-[0.68rem] uppercase tracking-[0.22em] text-[var(--muted)]">Area</p>
            <p class="mt-1 text-lg font-semibold text-[var(--ink)]">{{ property.areaSqFt | number }} sqft</p>
          </div>
        </div>

        <div class="mt-4 grid grid-cols-3 gap-3">
          <div class="border border-[var(--line)] bg-white p-3">
            <p class="text-[0.68rem] uppercase tracking-[0.22em] text-[var(--muted)]">Yield</p>
            <p class="mt-1 text-lg font-semibold text-[var(--ink)]">{{ property.yieldEstimate }}%</p>
          </div>
          <div class="border border-[var(--line)] bg-white p-3">
            <p class="text-[0.68rem] uppercase tracking-[0.22em] text-[var(--muted)]">Walk</p>
            <p class="mt-1 text-lg font-semibold text-[var(--ink)]">{{ property.walkScore }}</p>
          </div>
          <div class="border border-[var(--line)] bg-white p-3">
            <p class="text-[0.68rem] uppercase tracking-[0.22em] text-[var(--muted)]">DOM</p>
            <p class="mt-1 text-lg font-semibold text-[var(--ink)]">{{ property.daysOnMarket }}</p>
          </div>
        </div>

        <p class="mt-4 text-sm leading-6 text-[var(--muted)]">{{ property.description }}</p>

        <div class="mt-4 flex gap-3">
          <a class="btn-primary" [routerLink]="['/listing', property.id]" (click)="close()">Full detail</a>
        </div>
      </div>
    }
  `,
})
export class QuickViewPanel {
  readonly property = signal<PropertySummary | null>(null);
  private overlayRef: OverlayRef | null = null;

  setOverlayRef(ref: OverlayRef) {
    this.overlayRef = ref;
  }

  close() {
    this.overlayRef?.dispose();
  }
}

@Injectable({ providedIn: 'root' })
export class PropertyQuickView {
  private readonly overlay = inject(Overlay);
  private currentRef: OverlayRef | null = null;
  private subs: { unsubscribe(): void }[] = [];

  open(property: PropertySummary) {
    this.close();

    const positionStrategy = this.overlay
      .position()
      .global()
      .centerHorizontally()
      .centerVertically();

    this.currentRef = this.overlay.create({
      positionStrategy,
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-dark-backdrop',
    });

    const portal = new ComponentPortal(QuickViewPanel);
    const componentRef = this.currentRef.attach(portal);
    componentRef.instance.property.set(property);
    componentRef.instance.setOverlayRef(this.currentRef);

    this.subs.push(
      this.currentRef.backdropClick().subscribe(() => this.close()),
      this.currentRef.keydownEvents().subscribe((event) => {
        if (event.key === 'Escape') this.close();
      }),
    );
  }

  close() {
    this.subs.forEach((s) => s.unsubscribe());
    this.subs = [];
    this.currentRef?.dispose();
    this.currentRef = null;
  }
}
