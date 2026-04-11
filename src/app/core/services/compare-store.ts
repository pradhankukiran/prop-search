import { Injectable, computed, signal } from '@angular/core';
import type { PropertySummary } from '../data/models';

const MAX_COMPARE = 3;

@Injectable({ providedIn: 'root' })
export class CompareStore {
  readonly items = signal<PropertySummary[]>([]);
  readonly ids = computed(() => this.items().map((p) => p.id));
  readonly count = computed(() => this.items().length);
  readonly isFull = computed(() => this.items().length >= MAX_COMPARE);

  isComparing(id: string): boolean {
    return this.ids().includes(id);
  }

  toggle(property: PropertySummary) {
    if (this.isComparing(property.id)) {
      this.items.update((items) => items.filter((p) => p.id !== property.id));
    } else if (!this.isFull()) {
      this.items.update((items) => [...items, property]);
    }
  }

  clear() {
    this.items.set([]);
  }
}
