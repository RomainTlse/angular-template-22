import { type Routes } from '@angular/router';

import { pageGuards } from '@core/routing/guards/page-guards';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./core/layout/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      {
        path: '',
        canActivateChild: pageGuards,
        children: [
          {
            path: '',
            loadComponent: () => import('./features/home/pages/home/home').then((m) => m.Home),
            title: 'pages.home.title',
          },
          {
            path: 'a-propos',
            loadChildren: () => import('./features/about/about.routes').then((m) => m.aboutRoutes),
          },
          { path: 'home', redirectTo: '', pathMatch: 'full' },
        ],
      },
      {
        path: '**',
        loadComponent: () => import('./features/not-found/pages/not-found/not-found').then((m) => m.NotFound),
        title: 'pages.notFound.title',
      },
    ],
  },
];
