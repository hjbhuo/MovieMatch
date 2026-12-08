import { Routes } from '@angular/router';
import { authGuard, guestGuard, adminGuard } from './guards';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'login', canActivate: [guestGuard], loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage) },
  { path: 'register', canActivate: [guestGuard], loadComponent: () => import('./pages/register/register.page').then(m => m.RegisterPage) },
  { path: 'home', canActivate: [authGuard], loadComponent: () => import('./home/home.page').then(m => m.HomePage) },
  { path: 'movie/:id', canActivate: [authGuard], loadComponent: () => import('./pages/movie-detail/movie-detail.page').then(m => m.MovieDetailPage) },
  { path: 'playlist', canActivate: [authGuard], loadComponent: () => import('./pages/playlist/playlist.page').then(m => m.PlaylistPage) },
  { path: 'matches', canActivate: [authGuard], loadComponent: () => import('./pages/matches/matches.page').then(m => m.MatchesPage) },
  { path: 'admin', redirectTo: 'admin/users', pathMatch: 'full' },
  { path: 'admin/users', canActivate: [authGuard, adminGuard], loadComponent: () => import('./pages/admin/admin-users.page').then(m => m.AdminUsersPage) },
  { path: 'admin/movies', canActivate: [authGuard, adminGuard], loadComponent: () => import('./pages/admin/admin-movies.page').then(m => m.AdminMoviesPage) },
    { path: 'admin/movies/new', canActivate: [authGuard, adminGuard], loadComponent: () => import('./pages/admin/admin-movie-form.page').then(m => m.AdminMovieFormPage) },
  { path: '**', redirectTo: 'home' },
];