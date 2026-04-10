import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PropertyCard } from '../../shared/ui/property-card';
import { SavedPropertyStore } from '../../core/services/saved-property-store';

@Component({
  selector: 'app-saved-page',
  imports: [PropertyCard, RouterLink],
  template: `
    <section class="page-shell">
      <div class="hero-panel overflow-hidden px-6 py-6 md:px-8 md:py-8">
        <p class="eyebrow">Saved inventory</p>
        <h1 class="mt-4 font-display text-[clamp(3rem,6vw,5.1rem)] leading-[0.92] tracking-tight text-[var(--ink)]">
          A shortlist that behaves like a product feature, not a local demo hack.
        </h1>
        <p class="mt-5 max-w-2xl text-base leading-7 text-[color-mix(in_srgb,var(--ink)_74%,white)]">
          The save state lives in a signal-backed store and stays in sync with the mock API.
        </p>
      </div>

      <div class="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_380px]">
        <section class="glass-panel p-5">
          @if (savedStore.loading()) {
            <div class="space-y-3">
              @for (placeholder of placeholders; track placeholder) {
                <div class="h-[224px] animate-pulse rounded-[28px] bg-white/62"></div>
              }
            </div>
          } @else if (savedStore.savedItems().length === 0) {
            <div class="rounded-[28px] border border-dashed border-[var(--line)] bg-white/60 p-8 text-center">
              <p class="eyebrow">No saved listings</p>
              <p class="mt-3 font-display text-[2rem] text-[var(--ink)]">Nothing bookmarked yet.</p>
              <a class="btn-primary mt-6" routerLink="/search">Return to search</a>
            </div>
          } @else {
            <div class="space-y-3">
              @for (property of savedStore.savedItems(); track property.id) {
                <app-property-card
                  [property]="property"
                  [isSaved]="true"
                  [saving]="savedStore.isSaving(property.id)"
                  (toggleSaved)="savedStore.toggle($event)"
                />
              }
            </div>
          }
        </section>

        <aside class="space-y-6">
          <section class="glass-panel p-5">
            <p class="eyebrow">Why save matters</p>
            <div class="mt-4 space-y-3">
              <div class="rounded-[22px] border border-[var(--line)] bg-white/72 px-4 py-4 text-sm leading-6 text-[var(--ink)]">
                Search to save conversion is a useful proxy for listing quality and UI clarity.
              </div>
              <div class="rounded-[22px] border border-[var(--line)] bg-white/72 px-4 py-4 text-sm leading-6 text-[var(--ink)]">
                Keeping this flow API-shaped makes collaboration with backend teams simpler later.
              </div>
            </div>
          </section>

          <section class="glass-panel p-5">
            <p class="eyebrow">Next route</p>
            <h2 class="mt-3 font-display text-[2rem] leading-none text-[var(--ink)]">Continue browsing</h2>
            <p class="mt-3 text-sm leading-6 text-[var(--muted)]">
              Head back to the search route to test the map sync, filters, and virtualized result list.
            </p>
            <a class="btn-secondary mt-5" routerLink="/search">Back to search</a>
          </section>
        </aside>
      </div>
    </section>
  `,
})
export class SavedPage {
  protected readonly savedStore = inject(SavedPropertyStore);
  protected readonly placeholders = [1, 2, 3];
}
