import { type Routes } from '@angular/router';

export const aboutRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/about/about').then((m) => m.About),
    title: 'pages.about.title',
  },
];
