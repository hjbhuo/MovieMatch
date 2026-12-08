import { Injectable, inject, signal } from '@angular/core';
import { Auth, user } from '@angular/fire/auth';
import { Firestore, arrayRemove, arrayUnion, doc, docData, updateDoc } from '@angular/fire/firestore';
import { of, switchMap } from 'rxjs';

// Playlist de films favoris de l'utilisateur connecté, stockée dans users/{uid}.favorites
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private auth = inject(Auth);
  private db = inject(Firestore);

  // identifiants TMDB des favoris, mis à jour en temps réel
  readonly ids = signal<number[]>([]);

  constructor() {
    user(this.auth)
      .pipe(switchMap(u => (u ? docData(doc(this.db, 'users', u.uid)) : of(null))))
      .subscribe(profile => this.ids.set((profile?.['favorites'] as number[] | undefined) ?? []));
  }

  isFavorite(movieId: number): boolean {
    return this.ids().includes(movieId);
  }

  async toggle(movieId: number): Promise<void> {
    const uid = this.auth.currentUser?.uid;
    if (!uid) throw new Error('Vous devez être connecté');
    await updateDoc(doc(this.db, 'users', uid), {
      favorites: this.isFavorite(movieId) ? arrayRemove(movieId) : arrayUnion(movieId),
    });
  }
}