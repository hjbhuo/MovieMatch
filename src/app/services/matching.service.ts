import { Injectable, inject } from '@angular/core';
import { Firestore, collection, getDocs } from '@angular/fire/firestore';
import { MovieService } from './movie.service';
import { compareMovieLists, MIN_MATCH, UserMatch } from './matching';
import { AppUser, Movie } from '../models';

@Injectable({ providedIn: 'root' })
export class MatchingService {
  private db = inject(Firestore);
  private movies = inject(MovieService);

  // transforme une liste d'identifiants en films (ignore ceux qu'on ne trouve pas)
  private async moviesOf(ids: number[]): Promise<Movie[]> {
    const list = await Promise.all(ids.map(id => this.movies.details(id).catch(() => null)));
    return list.filter((m): m is Movie => m !== null);
  }

  async findMatches(me: AppUser): Promise<UserMatch[]> {
    const mine = await this.moviesOf(me.favorites ?? []);
    if (mine.length === 0) return [];

    const snap = await getDocs(collection(this.db, 'users'));
    const others = snap.docs
      .map(d => ({ ...d.data(), uid: d.id }) as AppUser)
      .filter(u => u.uid !== me.uid && u.active);       // pas moi, pas les comptes désactivés

    const results = await Promise.all(
      others.map(async user => ({
        user,
        ...compareMovieLists(mine, await this.moviesOf(user.favorites ?? [])),
      })),
    );

    return results.filter(r => r.percent > MIN_MATCH).sort((a, b) => b.percent - a.percent);
  }
}