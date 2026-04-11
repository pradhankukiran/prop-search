import { Component, computed, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="min-h-screen px-4 py-4 text-[var(--ink)] md:px-6 lg:px-8">
      <div class="mx-auto grid min-h-[calc(100vh-2rem)] max-w-[1600px] gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside class="glass-panel overflow-hidden px-6 py-6 lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)]">
          <div class="flex items-center justify-between gap-3">
            <div>
              <a class="font-display text-3xl tracking-tight text-[var(--ink)]" routerLink="/search">
                prop-search
              </a>
              <p class="mt-2 text-sm text-[var(--muted)]">{{ routeLabel() }}</p>
            </div>
            <a class="btn-secondary hidden md:inline-flex" routerLink="/manage/listings/new">Create listing</a>
          </div>

          <nav class="mt-8 space-y-2" aria-label="Main navigation">
            @for (item of navItems; track item.path) {
              <a
                [routerLink]="item.path"
                routerLinkActive="bg-[var(--ink)] text-white"
                #rla="routerLinkActive"
                [attr.aria-current]="rla.isActive ? 'page' : null"
                class="group flex items-center justify-between border border-[var(--line)] bg-white px-4 py-3 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--ink)]"
              >
                <span class="flex items-center gap-3">
                  <span class="text-lg leading-none">{{ item.icon }}</span>
                  <span>{{ item.label }}</span>
                </span>
                <span class="text-xs uppercase tracking-[0.24em] text-current/60">{{ item.short }}</span>
              </a>
            }
          </nav>

          <div class="mt-8 border border-[var(--line)] bg-white p-5">
            <p class="eyebrow">Current Route</p>
            <p class="mt-2 font-display text-3xl text-[var(--ink)]">{{ routeLabel() }}</p>
            <p class="mt-3 text-sm leading-6 text-[var(--muted)]">
              Route views lazy-load independently while the shell stays fixed.
            </p>
            <a class="btn-secondary mt-5" routerLink="/manage/listings/new">Create listing</a>
          </div>
        </aside>

        <main class="min-w-0" id="main-content" role="main">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
})
export class App {
  private readonly router = inject(Router);

  protected readonly navItems = [
    { path: '/search', label: 'Search', short: 'Live', icon: '⌘' },
    { path: '/dashboard', label: 'Dashboard', short: 'Ops', icon: '◔' },
    { path: '/manage/listings', label: 'Manage Listings', short: 'CRM', icon: '▣' },
    { path: '/compare', label: 'Compare', short: 'Eval', icon: '⇔' },
    { path: '/saved', label: 'Saved', short: 'Sync', icon: '♥' },
  ] as const;

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  protected readonly routeLabel = computed(() => {
    const url = this.currentUrl();

    if (url.startsWith('/dashboard')) {
      return 'Portfolio dashboard';
    }

    if (url.startsWith('/manage')) {
      return 'Listing operations';
    }

    if (url.startsWith('/compare')) {
      return 'Property comparison';
    }

    if (url.startsWith('/saved')) {
      return 'Saved shortlist';
    }

    if (url.startsWith('/listing')) {
      return 'Listing detail';
    }

    return 'Property search';
  });
}
