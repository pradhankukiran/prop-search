import { CurrencyPipe, DatePipe } from '@angular/common';
import { type CdkDragDrop, CdkDrag, CdkDropList, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import type { ListingStage, ManagedListing } from '../../core/data/models';
import { PropertyApiService } from '../../core/services/property-api.service';

@Component({
  selector: 'app-manage-listings-page',
  imports: [CurrencyPipe, DatePipe, RouterLink, CdkDropList, CdkDrag],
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
        <div class="mt-6 grid gap-4 xl:grid-cols-3" cdkDropListGroup>
          @for (column of pipelineColumns(); track column.stage) {
            <section class="glass-panel min-h-[320px] p-4">
              <div class="mb-4 flex items-center justify-between gap-3">
                <h2 class="eyebrow">{{ column.label }}</h2>
                <span class="stat-chip">{{ column.items.length }}</span>
              </div>
              <div
                cdkDropList
                [cdkDropListData]="column.items"
                [id]="column.stage"
                [cdkDropListConnectedTo]="connectedStages(column.stage)"
                class="min-h-[200px] space-y-3"
                (cdkDropListDropped)="drop($event)"
              >
                @for (listing of column.items; track listing.id) {
                  <div cdkDrag class="cursor-grab border border-[var(--line)] bg-white p-4 transition active:cursor-grabbing">
                    <div class="flex items-start justify-between gap-3">
                      <div class="min-w-0">
                        <p class="truncate font-display text-lg leading-tight text-[var(--ink)]">{{ listing.title }}</p>
                        <p class="mt-1 text-sm text-[var(--muted)]">{{ listing.neighborhood }}</p>
                      </div>
                      <span class="status-pill shrink-0" [class.status-pill-accent]="listing.stage === 'active'" [class.status-pill-secondary]="listing.stage === 'review'">
                        {{ listing.stage }}
                      </span>
                    </div>
                    <div class="mt-3 flex items-center justify-between gap-3 text-sm">
                      <span class="font-semibold text-[var(--ink)]">{{ listing.price | currency: 'USD' : 'symbol' : '1.0-0' }}</span>
                      <div class="flex gap-2">
                        <a class="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)] hover:text-[var(--ink)]" [routerLink]="['/manage/listings', listing.id, 'edit']">Edit</a>
                        <a class="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)] hover:text-[var(--ink)]" [routerLink]="['/listing', listing.id]">View</a>
                      </div>
                    </div>
                    <div class="mt-3">
                      <div class="h-1.5 overflow-hidden bg-[rgba(0,0,0,0.08)]">
                        <div class="h-full bg-black" [style.width.%]="listing.completion"></div>
                      </div>
                    </div>
                  </div>
                }
              </div>
            </section>
          }
        </div>
      }
    </section>
  `,
})
export class ManageListingsPage {
  private readonly api = inject(PropertyApiService);

  protected readonly placeholders = [1, 2, 3, 4];

  private readonly listingsResource = rxResource({
    stream: () => this.api.getManagedListings(),
  });

  protected readonly loading = computed(() => this.listingsResource.isLoading());
  protected readonly listings = computed<ManagedListing[]>(() => this.listingsResource.value() ?? []);

  private readonly stages: { stage: ListingStage; label: string; note: string }[] = [
    { stage: 'active', label: 'Active', note: 'Public-facing inventory' },
    { stage: 'review', label: 'Review', note: 'Waiting on QA and launch sign-off' },
    { stage: 'draft', label: 'Draft', note: 'Still being assembled by the team' },
  ];

  protected readonly pipelineSummary = computed(() => {
    const listings = this.listings();
    return this.stages.map((s) => ({
      label: s.label,
      count: listings.filter((listing) => listing.stage === s.stage).length,
      note: s.note,
    }));
  });

  protected readonly pipelineBoard = signal<Record<ListingStage, ManagedListing[]>>({
    active: [],
    review: [],
    draft: [],
  });

  protected readonly pipelineColumns = computed(() => {
    const board = this.pipelineBoard();
    if (board.active.length || board.review.length || board.draft.length) {
      return this.stages.map((s) => ({ ...s, items: board[s.stage] }));
    }
    const listings = this.listings();
    return this.stages.map((s) => ({
      ...s,
      items: listings.filter((listing) => listing.stage === s.stage),
    }));
  });

  protected connectedStages(current: ListingStage): string[] {
    return this.stages.map((s) => s.stage).filter((s) => s !== current);
  }

  protected drop(event: CdkDragDrop<ManagedListing[]>) {
    const board = this.pipelineBoard();
    const currentBoard = {
      active: [...(board.active.length || board.review.length || board.draft.length ? board.active : this.listings().filter((l) => l.stage === 'active'))],
      review: [...(board.active.length || board.review.length || board.draft.length ? board.review : this.listings().filter((l) => l.stage === 'review'))],
      draft: [...(board.active.length || board.review.length || board.draft.length ? board.draft : this.listings().filter((l) => l.stage === 'draft'))],
    };

    const prevStage = event.previousContainer.id as ListingStage;
    const newStage = event.container.id as ListingStage;

    if (prevStage === newStage) {
      moveItemInArray(currentBoard[prevStage], event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(currentBoard[prevStage], currentBoard[newStage], event.previousIndex, event.currentIndex);
      currentBoard[newStage][event.currentIndex] = {
        ...currentBoard[newStage][event.currentIndex],
        stage: newStage,
      };
    }

    this.pipelineBoard.set(currentBoard);
  }
}
