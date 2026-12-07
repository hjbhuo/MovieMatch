import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage) },
  { path: 'register', loadComponent: () => import('./pages/register/register.page').then((m) => m.RegisterPage) },
  {
    path: 'tabs',
    loadComponent: () => import('./pages/tabs/tabs.page').then((m) => m.TabsPage),
    children: [
      { path: 'movies', loadComponent: () => import('./pages/movies/movies.page').then((m) => m.MoviesPage) },
      { path: '', redirectTo: 'movies', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'login' },
];