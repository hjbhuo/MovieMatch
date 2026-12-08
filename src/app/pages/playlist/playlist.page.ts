import { Component, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonSpinner } from '@ionic/angular';
import { FavoritesService } from '../../services/favorites.service';
import { MovieService } from '../../services/movie.service';
import { MovieCardComponent } from '../../components/movie-card/movie-card.component';
import { Movie } from '../../models';

@Component({
  selector: 'app-playlist',
  standalone: true,
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonSpinner,
            MovieCardComponent, RouterLink],
  template: `
  <ion-header class="ion-no-border">
    <ion-toolbar>
      <ion-buttons slot="start"><ion-back-button defaultHref="/home" text=""></ion-back-button></ion-buttons>
      <ion-title>Ma playlist</ion-title>
    </ion-toolbar>
  </ion-header>

  <ion-content>
    @if (loading()) {
      <div class="center"><ion-spinner></ion-spinner></div>
    } @else if (movies().length === 0) {
      <p class="empty">Votre playlist est vide.
        <a routerLink="/home">Parcourir les films</a> et appuyez sur le cœur pour en ajouter.</p>
    } @else {
      <p class="count">{{ movies().length }} film{{ movies().length > 1 ? 's' : '' }}</p>
      <div class="grid">
        @for (m of movies(); track m.id) {
          <div class="item">
            <app-movie-card [movie]="m" />
            <button class="remove" (click)="remove(m.id)">Retirer</button>
          </div>
        }
      </div>
    }
  </ion-content>`,
  styles: [`
    .center { display: flex; justify-content: center; padding-top: 30vh; }
    .empty { margin: 32px 16px; color: var(--cm-muted); }
    .empty a { color: var(--cm-gold); }
    .count { margin: 8px 16px 16px; color: var(--cm-muted); }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 18px 12px; padding: 0 16px 32px; }
    .remove {
      margin-top: 8px; width: 100%; padding: 6px; border-radius: 8px; cursor: pointer;
      background: transparent; color: var(--cm-muted); border: 1px solid var(--cm-line);
    }
  `],
})
export class PlaylistPage {
  private favorites = inject(FavoritesService);
  private movieService = inject(MovieService);

  movies = signal<Movie[]>([]);
  loading = signal(true);
  private req = 0;

  constructor() {
    // recharge la liste à chaque changement des favoris
    effect(() => {
      const ids = this.favorites.ids();
      void this.load(ids);
    });
  }

  private async load(ids: number[]) {
    const id = ++this.req;
    const list = await Promise.all(ids.map(i => this.movieService.details(i).catch(() => null)));
    if (id !== this.req) return;
    this.movies.set(list.filter((m): m is Movie => m !== null));
    this.loading.set(false);
  }

  remove(movieId: number) {
    return this.favorites.toggle(movieId);
  }
}