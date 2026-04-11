import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'search',
  },
  {
    path: 'search',
    title: 'Property Search',
    loadComponent: () =>
      import('./features/search/search-page').then((module) => module.SearchPage),
  },
  {
    path: 'listing/:id',
    title: 'Listing Detail',
    loadComponent: () =>
      import('./features/listing/listing-page').then((module) => module.ListingPage),
  },
  {
    path: 'dashboard',
    title: 'Portfolio Dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard-page').then((module) => module.DashboardPage),
  },
  {
    path: 'manage/listings',
    title: 'Manage Listings',
    loadComponent: () =>
      import('./features/manage/manage-listings-page').then((module) => module.ManageListingsPage),
  },
  {
    path: 'manage/listings/new',
    title: 'New Listing',
    loadComponent: () =>
      import('./features/manage/listing-editor-page').then((module) => module.ListingEditorPage),
  },
  {
    path: 'manage/listings/:id/edit',
    title: 'Edit Listing',
    loadComponent: () =>
      import('./features/manage/listing-editor-page').then((module) => module.ListingEditorPage),
  },
  {
    path: 'compare',
    title: 'Compare Properties',
    loadComponent: () =>
      import('./features/compare/compare-page').then((module) => module.ComparePage),
  },
  {
    path: 'saved',
    title: 'Saved Properties',
    loadComponent: () =>
      import('./features/saved/saved-page').then((module) => module.SavedPage),
  },
  {
    path: '**',
    redirectTo: 'search',
  },
];
