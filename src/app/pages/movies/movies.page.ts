import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonSearchbar, IonTitle, IonToolbar } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { heart, heartOutline, logOutOutline } from 'ionicons/icons';

interface Movie {
  id: number;
  title: string;
  year: number;
  genres: string[];
  rating: number;
  emoji: string;
  hue: number; // couleur de l'affiche (en attendant les vraies images TMDB)
}

@Component({
  selector: 'app-movies',
  templateUrl: './movies.page.html',
  styleUrl: './movies.page.scss',
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonSearchbar, IonContent],
})
export class MoviesPage {
  private router = inject(Router);

  // Données fictives : seront remplacées par l'API TMDB
  movies: Movie[] = [
    { id: 1, title: 'Avatar', year: 2009, genres: ['Science-fiction', 'Aventure'], rating: 7.6, emoji: '🌌', hue: 200 },
    { id: 2, title: 'Titanic', year: 1997, genres: ['Romance', 'Drame'], rating: 7.9, emoji: '🚢', hue: 215 },
    { id: 3, title: 'Inception', year: 2010, genres: ['Science-fiction', 'Action'], rating: 8.4, emoji: '🌀', hue: 260 },
    { id: 4, title: 'Interstellar', year: 2014, genres: ['Science-fiction', 'Drame'], rating: 8.5, emoji: '🪐', hue: 280 },
    { id: 5, title: 'The Dark Knight', year: 2008, genres: ['Action', 'Crime'], rating: 8.5, emoji: '🦇', hue: 240 },
    { id: 6, title: 'Forrest Gump', year: 1994, genres: ['Drame', 'Romance'], rating: 8.5, emoji: '🏃', hue: 30 },
    { id: 7, title: 'Shutter Island', year: 2010, genres: ['Thriller', 'Mystère'], rating: 8.2, emoji: '🏝️', hue: 170 },
    { id: 8, title: 'La La Land', year: 2016, genres: ['Romance', 'Musical'], rating: 7.9, emoji: '🎹', hue: 330 },
  ];

  query = signal('');
  favorites = signal<Set<number>>(new Set());

  /** Films filtrés selon la recherche (titre, genre ou année). */
  filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.movies;
    return this.movies.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.genres.some((g) => g.toLowerCase().includes(q)) ||
        String(m.year).includes(q),
    );
  });

  constructor() {
    addIcons({ heart, heartOutline, logOutOutline });
  }

  onSearch(ev: Event): void {
    this.query.set(((ev as CustomEvent).detail.value ?? '') as string);
  }

  isFavorite(id: number): boolean {
    return this.favorites().has(id);
  }

  toggleFavorite(id: number): void {
    const next = new Set(this.favorites());
    if (next.has(id)) next.delete(id);
    else next.add(id);
    this.favorites.set(next);
  }

  posterBackground(m: Movie): string {
    return `linear-gradient(135deg, hsl(${m.hue} 70% 48%), hsl(${m.hue + 40} 70% 22%))`;
  }

  logout(): void {
    // TODO (étape Firebase) : AuthService.logout()
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}