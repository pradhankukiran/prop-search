import { HttpClient } from '@angular/common/http';
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { Observable } from 'rxjs';
import { finalize } from 'rxjs';
import type { PropertySummary } from '../data/models';

@Injectable({ providedIn: 'root' })
export class SavedPropertyStore {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(true);
  readonly savingIds = signal<string[]>([]);
  readonly savedItems = signal<PropertySummary[]>([]);
  readonly savedIds = computed(() => this.savedItems().map((property) => property.id));

  constructor() {
    this.refresh();
  }

  refresh() {
    this.loading.set(true);
    this.http
      .get<PropertySummary[]>('/api/saved-properties')
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (items) => this.savedItems.set(items),
        error: () => this.savedItems.set([]),
      });
  }

  isSaved(id: string) {
    return this.savedIds().includes(id);
  }

  isSaving(id: string) {
    return this.savingIds().includes(id);
  }

  toggle(property: PropertySummary) {
    if (this.isSaving(property.id)) {
      return;
    }

    this.markSaving(property.id, true);
    const request: Observable<PropertySummary | null> = this.isSaved(property.id)
      ? this.http.delete<null>(`/api/saved-properties/${property.id}`)
      : this.http.post<PropertySummary>(`/api/saved-properties/${property.id}`, {});

    request.pipe(finalize(() => this.markSaving(property.id, false)), takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (response) => {
        if (response) {
          this.savedItems.update((items) => {
            if (items.some((item) => item.id === response.id)) {
              return items;
            }

            return [response, ...items];
          });
          return;
        }

        this.savedItems.update((items) => items.filter((item) => item.id !== property.id));
      },
      error: () => undefined,
    });
  }

  private markSaving(id: string, active: boolean) {
    this.savingIds.update((ids) =>
      active ? [...ids, id] : ids.filter((savingId) => savingId !== id),
    );
  }
}
