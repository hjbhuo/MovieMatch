import { Injectable, inject } from '@angular/core';
import { MovieService } from './movie.service';
import { Movie } from '../models';

export interface SimilarMovie extends Movie {
  sharedGenres: string[];
  sharedActors: string[];
  score: number;
}

@Injectable({ providedIn: 'root' })
export class RecommendationService {
  private movies = inject(MovieService);

  // compare un film à un film de référence et calcule le score
  private compare(base: Movie, other: Movie): SimilarMovie {
    const sharedGenres = other.genres.filter(g => base.genres.includes(g));
    const sharedActors = other.actors.filter(a => base.actors.includes(a));
    return {
      ...other,
      sharedGenres,
      sharedActors,
      score: sharedGenres.length * 2 + sharedActors.length * 3,
    };
  }

  async similarTo(base: Movie, limit = 8): Promise<SimilarMovie[]> {
    const ids = await this.movies.genreIdsByName(base.genres);
    if (ids.length === 0) return [];

    // 1. films candidats : ceux qui ont les 2 premiers genres, puis ceux qui en ont au moins un
    const main = ids.slice(0, 2);
    const [and1, and2, or1] = await Promise.all([
      this.movies.discover(main, 'and', 1),
      this.movies.discover(main, 'and', 2),
      this.movies.discover(ids, 'or', 1),
    ]);

    const unique = new Map<number, Movie>();
    [...and1, ...and2, ...or1].forEach(m => {
      if (m.id !== base.id) unique.set(m.id, m);      // on exclut le film lui-même
    });

    // 2. premier tri avec les genres seulement (les acteurs ne sont pas encore connus)
    const preselected = [...unique.values()]
      .map(m => this.compare(base, m))
      .sort((a, b) => b.score - a.score)
      .slice(0, 12);

    // 3. on charge les acteurs de ces 12 films, puis on recalcule avec genres + acteurs
    const detailed = await Promise.all(preselected.map(m => this.movies.details(m.id)));
    return detailed
      .map(m => this.compare(base, m))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }
}