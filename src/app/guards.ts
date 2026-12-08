import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './services/auth.service';

// Accès réservé aux utilisateurs connectés dont le compte est actif.
// Si l'admin a désactivé le compte pendant la session, on déconnecte l'utilisateur.
export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const profile = await auth.currentProfile();
  if (profile?.active) return true;
  if (profile) await auth.logout();
  return router.createUrlTree(['/login']);
};

// Accès réservé aux administrateurs.
export const adminGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const profile = await auth.currentProfile();
  if (profile?.active && profile.role === 'admin') return true;
  return router.createUrlTree([profile ? '/home' : '/login']);
};

// Pour /login et /register : un utilisateur déjà connecté est renvoyé vers l'accueil.
export const guestGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const profile = await auth.currentProfile();
  return profile?.active ? router.createUrlTree(['/home']) : true;
};