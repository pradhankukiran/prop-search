import { CurrencyPipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, linkedSignal, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, finalize, forkJoin, map, of, startWith, switchMap, tap } from 'rxjs';
import { LISTING_STAGES, PROPERTY_TYPES } from '../../core/data/models';
import type { ListingDraftPayload } from '../../core/data/models';
import { PropertyApiService } from '../../core/services/property-api.service';

@Component({
  selector: 'app-listing-editor-page',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  template: `
    <section class="page-shell">
      <div class="hero-panel overflow-hidden px-6 py-6 md:px-8 md:py-8">
        <p class="eyebrow">Listing editor</p>
        <h1 class="mt-4 font-display text-[clamp(3rem,6vw,5rem)] leading-[0.92] tracking-tight text-[var(--ink)]">
          {{ editingId() ? 'Refine the listing before launch.' : 'Create a new listing package.' }}
        </h1>
        <p class="mt-5 max-w-2xl text-base leading-7 text-[color-mix(in_srgb,var(--ink)_74%,white)]">
          Typed reactive forms, mock persistence, and the right amount of operational context for
          frontend-only delivery.
        </p>
      </div>

      <div class="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_400px]">
        <section class="glass-panel p-6">
          @if (loading()) {
            <div class="h-[560px] animate-pulse rounded-[28px] bg-white/60"></div>
          } @else {
            <form class="space-y-5" [formGroup]="form" (ngSubmit)="submit()" aria-label="Listing editor form">
              <div class="grid gap-5 md:grid-cols-2">
                <label class="space-y-2 md:col-span-2">
                  <span class="eyebrow">Headline</span>
                  <input class="field-input" type="text" formControlName="title" placeholder="Sunlit 3-bed townhouse in Zilker" />
                </label>

                <label class="space-y-2">
                  <span class="eyebrow">Neighborhood</span>
                  <select class="field-input" formControlName="neighborhood">
                    @for (neighborhood of neighborhoods; track neighborhood) {
                      <option [value]="neighborhood">{{ neighborhood }}</option>
                    }
                  </select>
                </label>

                <label class="space-y-2">
                  <span class="eyebrow">Property type</span>
                  <select class="field-input" formControlName="propertyType">
                    @for (type of propertyTypes; track type) {
                      <option [value]="type">{{ type }}</option>
                    }
                  </select>
                </label>

                <label class="space-y-2">
                  <span class="eyebrow">Price</span>
                  <input class="field-input" type="number" formControlName="price" min="150000" />
                </label>

                <label class="space-y-2">
                  <span class="eyebrow">Stage</span>
                  <select class="field-input" formControlName="stage">
                    @for (stage of listingStages; track stage) {
                      <option [value]="stage">{{ stage }}</option>
                    }
                  </select>
                </label>

                <label class="space-y-2">
                  <span class="eyebrow">Beds</span>
                  <input class="field-input" type="number" formControlName="beds" min="1" max="6" />
                </label>

                <label class="space-y-2">
                  <span class="eyebrow">Baths</span>
                  <input class="field-input" type="number" formControlName="baths" min="1" max="6" />
                </label>

                <label class="space-y-2 md:col-span-2">
                  <span class="eyebrow">Area (sqft)</span>
                  <input class="field-input" type="number" formControlName="areaSqFt" min="600" />
                </label>

                <label class="space-y-2 md:col-span-2">
                  <span class="eyebrow">Description</span>
                  <textarea class="field-input min-h-[180px]" formControlName="description" placeholder="Position the listing, highlight the design choices, and note how it should land in the search experience."></textarea>
                </label>
              </div>

              @if (form.invalid && attemptedSubmit()) {
                <div role="alert" class="rounded-[22px] border border-[rgba(212,128,93,0.32)] bg-[rgba(212,128,93,0.1)] px-4 py-3 text-sm text-[var(--ink)]">
                  Complete every field before saving. The form stays strict to keep the data contract clean.
                </div>
              }

              <div class="flex flex-wrap gap-3">
                <button type="submit" class="btn-primary" [disabled]="saving()">
                  @if (saving()) {
                    Saving...
                  } @else {
                    <span>{{ editingId() ? 'Update listing' : 'Create listing' }}</span>
                  }
                </button>
                <a class="btn-secondary" routerLink="/manage/listings">Cancel</a>
              </div>
            </form>
          }
        </section>

        <aside class="space-y-6">
          <section class="glass-panel p-5">
            <p class="eyebrow">Preview summary</p>
            <h2 class="mt-3 font-display text-[2.2rem] leading-none text-[var(--ink)]">{{ formValue().title || 'Listing headline' }}</h2>
            <p class="mt-3 text-sm leading-6 text-[var(--muted)]">{{ formValue().neighborhood }} · {{ formValue().propertyType }}</p>
            <div class="mt-5 grid gap-3 sm:grid-cols-2">
              <div class="rounded-[22px] border border-[var(--line)] bg-white/72 p-4">
                <p class="eyebrow">Projected payment</p>
                <p class="mt-3 text-2xl font-semibold text-[var(--ink)]">{{ projectedPayment() | currency: 'USD' : 'symbol' : '1.0-0' }}</p>
              </div>
              <div class="rounded-[22px] border border-[var(--line)] bg-white/72 p-4">
                <p class="eyebrow">Launch stage</p>
                <p class="mt-3 text-2xl font-semibold capitalize text-[var(--ink)]">{{ formValue().stage }}</p>
              </div>
            </div>
            <p class="mt-5 text-sm leading-6 text-[var(--muted)]">
              Dense forms like this are where strict TypeScript and explicit state transitions pay off.
            </p>
          </section>

          <section class="glass-panel p-5">
            <p class="eyebrow">Why this matters</p>
            <div class="mt-4 space-y-3">
              <div class="rounded-[22px] border border-[var(--line)] bg-white/72 px-4 py-4 text-sm leading-6 text-[var(--ink)]">
                Frontend owns the listing workflow contract while backend teams evolve independently.
              </div>
              <div class="rounded-[22px] border border-[var(--line)] bg-white/72 px-4 py-4 text-sm leading-6 text-[var(--ink)]">
                The mock API keeps UI flows testable and demoable without any service dependency.
              </div>
            </div>
          </section>
        </aside>
      </div>
    </section>
  `,
})
export class ListingEditorPage {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(PropertyApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly propertyTypes = PROPERTY_TYPES;
  protected readonly listingStages = LISTING_STAGES;
  protected readonly neighborhoods = [
    'Downtown',
    'South Congress',
    'Mueller',
    'East Austin',
    'Clarksville',
    'Zilker',
    'Hyde Park',
    'Crestview',
  ];

  protected readonly loading = signal(false);
  protected readonly saving = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(10)]],
    neighborhood: ['Downtown', Validators.required],
    propertyType: ['House', Validators.required],
    price: [865_000, [Validators.required, Validators.min(150_000)]],
    beds: [3, [Validators.required, Validators.min(1)]],
    baths: [2, [Validators.required, Validators.min(1)]],
    areaSqFt: [1_820, [Validators.required, Validators.min(600)]],
    stage: ['active', Validators.required],
    description: ['', [Validators.required, Validators.minLength(80)]],
  });

  protected readonly editingId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id'))),
    { initialValue: null },
  );

  protected readonly attemptedSubmit = linkedSignal({
    source: this.editingId,
    computation: () => false,
  });

  protected readonly formValue = toSignal(
    this.form.valueChanges.pipe(startWith(this.form.getRawValue())),
    { initialValue: this.form.getRawValue() },
  );

  protected readonly projectedPayment = computed(() => Math.round((this.formValue().price ?? 0) * 0.0055));

  constructor() {
    toObservable(this.editingId)
      .pipe(
        tap((id) => {
          if (id) {
            this.loading.set(true);
          }
        }),
        switchMap((id) => {
          if (!id) {
            return of(null);
          }

          return forkJoin({
            property: this.api.getProperty(id),
            listing: this.api.getManagedListing(id),
          }).pipe(
            catchError(() => of(null)),
            finalize(() => this.loading.set(false)),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((payload) => {
        if (!payload) {
          return;
        }

        this.form.reset({
          title: payload.property.title,
          neighborhood: payload.property.neighborhood,
          propertyType: payload.property.propertyType,
          price: payload.property.price,
          beds: payload.property.beds,
          baths: payload.property.baths,
          areaSqFt: payload.property.areaSqFt,
          stage: payload.listing.stage,
          description: payload.property.description,
        });
      });
  }

  protected submit() {
    this.attemptedSubmit.set(true);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    const payload = this.form.getRawValue() as ListingDraftPayload;
    const request = this.editingId()
      ? this.api.updateManagedListing(this.editingId()!, payload)
      : this.api.createManagedListing(payload);

    request.pipe(finalize(() => this.saving.set(false)), takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => void this.router.navigateByUrl('/manage/listings'),
      error: () => undefined,
    });
  }
}
