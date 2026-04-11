import { RenderMode, type ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: 'search', renderMode: RenderMode.Client },
  { path: 'listing/:id', renderMode: RenderMode.Client },
  { path: 'dashboard', renderMode: RenderMode.Client },
  { path: 'manage/**', renderMode: RenderMode.Client },
  { path: 'saved', renderMode: RenderMode.Client },
  { path: 'compare', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Prerender },
];
