import { Component, OnInit, inject, input, signal } from '@angular/core';
import {
  IonHeader, IonToolbar, IonButtons, IonBackButton, IonContent, IonSpinner, IonIcon,
} from '@ionic/angular';
import { MovieService } from '../../services/movie.service';
import { RecommendationService, SimilarMovie } from '../../services/recommendation.service';
import { MovieCardComponent } from '../../components/movie-card/movie-card.component';
import { FavoritesService } from '../../services/favorites.service';
import { addIcons } from 'ionicons';
import { heart, heartOutline, star } from 'ionicons/icons';
import { Movie } from '../../models';

addIcons({ heart, heartOutline, star });

@Component({
  selector: 'app-movie-detail',
  standalone: true,
  imports: [IonHeader, IonToolbar, IonButtons, IonBackButton, IonContent, IonSpinner, IonIcon,
            MovieCardComponent],
  template: `
  <ion-header class="ion-no-border">
    <ion-toolbar>
      <ion-buttons slot="start">
        <ion-back-button defaultHref="/home" text=""></ion-back-button>
      </ion-buttons>
    </ion-toolbar>
  </ion-header>

  <ion-content [fullscreen]="true">
    @if (movie(); as m) {
      <section class="hero">
        @if (m.poster) {
          <div class="backdrop" [style.background-image]="'url(' + m.poster + ')'"></div>
        }
        <div class="hero-body">
          @if (m.poster) { <img class="poster" [src]="m.poster" [alt]="m.title" /> }
          <div class="info">
            <h1>{{ m.title }}</h1>
            <div class="facts">
              @if (m.year) { <span>{{ m.year }}</span> }
              @if (m.runtime) { <span>{{ duration(m.runtime) }}</span> }
              @if (m.rating; as r) {
                <span class="rating"><ion-icon name="star"></ion-icon>{{ r.toFixed(1) }}</span>
              }
            </div>
            <button class="fav" [class.on]="isFav()" (click)="toggleFav(m.id)">
              <ion-icon [name]="isFav() ? 'heart' : 'heart-outline'"></ion-icon>
              {{ isFav() ? 'Dans ma playlist' : 'Ajouter à ma playlist' }}
            </button>
          </div>
        </div>
      </section>

      <div class="body">
        @if (m.genres.length) {
          <div class="genres">
            @for (g of m.genres; track g) { <span class="chip">{{ g }}</span> }
          </div>
        }

        @if (m.overview) {
          <h2>Synopsis</h2>
          <p class="text">{{ m.overview }}</p>
        }

        @if (m.actors.length) {
          <h2>Distribution</h2>
          <p class="text">{{ m.actors.join(', ') }}</p>
        }

        <h2>Films similaires</h2>
        @if (loadingSimilar()) {
          <div class="row">
            @for (n of [1, 2, 3, 4, 5]; track n) { <div class="skeleton"></div> }
          </div>
        } @else if (similar().length === 0) {
          <p class="muted">Aucun film similaire trouvé.</p>
        } @else {
          <div class="row">
            @for (s of similar(); track s.id) {
              <app-movie-card [movie]="s" [note]="reason(s)" />
            }
          </div>
        }
      </div>
    } @else {
      <div class="center"><ion-spinner></ion-spinner></div>
    }
  </ion-content>`,
  styles: [`
    ion-header { position: absolute; top: 0; left: 0; right: 0; }
    ion-toolbar { --background: transparent; --border-width: 0; }
    ion-back-button {
      --color: var(--cm-text); --background: rgba(20, 22, 31, 0.6);
      --border-radius: 999px; --padding-start: 10px; --padding-end: 10px;
    }

    .hero { position: relative; overflow: hidden; padding: calc(var(--ion-safe-area-top, 0px) + 64px) 16px 24px; }
    .backdrop {
      position: absolute; inset: 0; background-size: cover; background-position: center;
      filter: blur(28px) brightness(0.55); transform: scale(1.3);
    }
    .hero::after {
      content: ''; position: absolute; inset: 0;
      background: linear-gradient(to bottom, transparent 35%, var(--cm-bg) 100%);
    }
    .hero-body { position: relative; z-index: 1; display: flex; gap: 16px; align-items: flex-end; }
    .poster { width: 130px; flex: none; aspect-ratio: 2 / 3; object-fit: cover; border-radius: 10px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5); }
    .info { min-width: 0; }
    h1 { margin: 0 0 10px; font-size: 1.6rem; font-weight: 800; line-height: 1.1; letter-spacing: -0.02em; }
    .facts { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 16px; font-size: 0.9rem; color: var(--cm-muted); }
    .rating { display: inline-flex; align-items: center; gap: 4px; font-weight: 600; color: var(--cm-gold); }

    .fav {
      display: inline-flex; align-items: center; gap: 6px; margin-top: 14px; padding: 8px 14px;
      border-radius: 999px; font-weight: 600; cursor: pointer; color: var(--cm-text);
      background: rgba(20, 22, 31, 0.6); border: 1px solid var(--cm-line);
    }
    .fav.on { color: var(--cm-gold); border-color: var(--cm-gold); }

    .body { padding: 4px 16px 40px; max-width: 760px; margin: 0 auto; }
    .genres { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
    .chip { padding: 5px 12px; border: 1px solid var(--cm-line); border-radius: 999px; font-size: 0.85rem; }
    h2 { margin: 28px 0 8px; font-size: 1.1rem; font-weight: 700; }
    .text { margin: 0; line-height: 1.6; max-width: 65ch; color: #d8d3ca; }
    .muted { color: var(--cm-muted); }

    .row { display: flex; gap: 12px; overflow-x: auto; padding-bottom: 8px; scroll-snap-type: x proximity; }
    .row app-movie-card { flex: 0 0 120px; scroll-snap-align: start; }
    .skeleton { flex: 0 0 120px; aspect-ratio: 2 / 3; border-radius: 10px; background: var(--cm-surface); animation: pulse 1.4s ease-in-out infinite; }
    @keyframes pulse { 50% { opacity: 0.55; } }
    @media (prefers-reduced-motion: reduce) { .skeleton { animation: none; } }

    .center { display: flex; justify-content: center; padding-top: 40vh; }

    @media (min-width: 700px) { .poster { width: 180px; } h1 { font-size: 2.2rem; } }
  `],
})
export class MovieDetailPage implements OnInit {
  private movies = inject(MovieService);
  private reco = inject(RecommendationService);
  private favorites = inject(FavoritesService);

  id = input.required<string>();
  movie = signal<Movie | null>(null);
  similar = signal<SimilarMovie[]>([]);
  loadingSimilar = signal(true);

  async ngOnInit() {
    const m = await this.movies.details(+this.id());
    this.movie.set(m);
    try {
      this.similar.set(await this.reco.similarTo(m));
    } catch { /* la liste reste vide */ }
    this.loadingSimilar.set(false);
  }

  isFav() { return this.favorites.isFavorite(+this.id()); }

  async toggleFav(movieId: number) {
    try { await this.favorites.toggle(movieId); } catch { /* non connecté : rien à faire */ }
  }

  duration(min: number) {
    const h = Math.floor(min / 60);
    const m = min % 60;
    return h ? `${h} h ${m.toString().padStart(2, '0')}` : `${m} min`;
  }

  // la raison de la recommandation, affichée sous chaque film similaire
  reason(s: SimilarMovie) {
    if (s.sharedActors.length) return 'Avec ' + s.sharedActors.slice(0, 2).join(', ');
    return s.sharedGenres.join(', ');
  }
}