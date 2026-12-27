import { Routes } from '@angular/router';
import { Home } from './pages/home';

export const routes: Routes = [
  { path: '', pathMatch: 'full', title: 'Shopping lists', component: Home },
  {
    path: 'lists',
    title: 'All lists',
    loadComponent: () => import('./pages/all-lists').then((m) => m.AllLists),
  },
  {
    path: 'lists/new',
    title: 'New list',
    loadComponent: () => import('./pages/new-list').then((m) => m.NewList),
  },
  {
    path: 'lists/:id',
    title: 'Shopping list',
    loadComponent: () => import('./pages/list-details').then((m) => m.ListDetails),
  },
  {
    path: 'import',
    title: 'Import',
    loadComponent: () => import('./pages/import-lists').then((m) => m.ImportLists),
  },
  {
    path: 'templates',
    title: 'Templates',
    loadComponent: () => import('./pages/all-templates').then((m) => m.AllTemplates),
  },
  { path: '**', redirectTo: '' },
];
