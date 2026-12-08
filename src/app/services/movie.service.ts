import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { CatalogService } from './catalog.service';
import { isCustomId, Movie } from '../models';

@Injectable({ providedIn: 'root' })
export class MovieService {
  private http = inject(HttpClient);
  private base = 'https://api.themoviedb.org/3';
  private img = 'https://image.tmdb.org/t/p/w500';
  private genreMap = new Map<number, string>();
  private catalog = inject(CatalogService);

   private cache = new Map<number, Movie>();

  private get<T>(path: string, params: Record<string, string | number> = {}) {
    return firstValueFrom(
      this.http.get<T>(`${this.base}${path}`, {
        params: { api_key: environment.tmdbKey, language: 'fr-FR', ...params },
      }),
    );
  }

  private async loadGenres() {
    if (this.genreMap.size) return;
    const r = await this.get<any>('/genre/movie/list');
    r.genres.forEach((g: any) => this.genreMap.set(g.id, g.name));
  }

  private toMovie(m: any): Movie {
    return {
      id: m.id,
      title: m.title,
      poster: m.poster_path ? this.img + m.poster_path : '',
      year: m.release_date ? +m.release_date.slice(0, 4) : 0,
      overview: m.overview,
      rating: m.vote_average,
      runtime: m.runtime,
      genres: m.genres
        ? m.genres.map((g: any) => g.name)
        : (m.genre_ids ?? []).map((id: number) => this.genreMap.get(id)).filter(Boolean),
      actors: m.credits?.cast?.slice(0, 5).map((a: any) => a.name) ?? [],
    };
  }

  async popular(page = 1): Promise<Movie[]> {
    await this.loadGenres();
    const r = await this.get<any>('/movie/popular', { page });
    return r.results.map((m: any) => this.toMovie(m));
  }

  async search(query: string): Promise<Movie[]> {
    await this.loadGenres();
    const r = await this.get<any>('/search/movie', { query });
    return r.results.map((m: any) => this.toMovie(m));
  }

  // détail complet avec acteurs (utile pour les recommandations)
    async details(id: number): Promise<Movie> {
    const cached = this.cache.get(id);
    if (cached) return cached;

    let movie: Movie;
    if (isCustomId(id)) {
      const custom = await this.catalog.get(id);       // film créé par l'admin
      if (!custom) throw new Error('Film introuvable');
      movie = custom;
    } else {
      const m = await this.get<any>(`/movie/${id}`, { append_to_response: 'credits' });
      movie = this.toMovie(m);
    }
    this.cache.set(id, movie);
    return movie;
  }

    // convertit les noms de genres ("Action") en identifiants TMDB, dans le même ordre
  async genreIdsByName(names: string[]): Promise<number[]> {
    await this.loadGenres();
    const entries = [...this.genreMap];
    return names
      .map(n => entries.find(([, name]) => name === n)?.[0])
      .filter((id): id is number => id !== undefined);
  }

  // mode 'and' : les films ont TOUS les genres / mode 'or' : AU MOINS UN des genres
  async discover(genreIds: number[], mode: 'and' | 'or' = 'or', page = 1): Promise<Movie[]> {
    await this.loadGenres();
    const r = await this.get<any>('/discover/movie', {
      with_genres: genreIds.join(mode === 'and' ? ',' : '|'),
      sort_by: 'popularity.desc',
      page,
    });
    return r.results.map((m: any) => this.toMovie(m));
  }

    async genres(): Promise<string[]> {
    await this.loadGenres();
    return [...this.genreMap.values()].sort((a, b) => a.localeCompare(b, 'fr'));
  }
}