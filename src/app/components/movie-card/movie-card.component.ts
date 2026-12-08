import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { star } from 'ionicons/icons';
import { Movie } from '../../models';

addIcons({ star });

@Component({
  selector: 'app-movie-card',
  standalone: true,
  imports: [RouterLink, IonIcon],
  template: `
  <a class="card" [routerLink]="['/movie', movie().id]">
    <div class="poster">
      @if (movie().poster) {
        <img [src]="movie().poster" [alt]="movie().title" loading="lazy" />
      } @else {
        <span class="fallback">{{ movie().title }}</span>
      }
      @if (movie().rating; as r) {
        <span class="rating"><ion-icon name="star"></ion-icon>{{ r.toFixed(1) }}</span>
      }
    </div>
    <div class="title">{{ movie().title }}</div>
    <div class="meta">{{ note() || movie().year }}</div>
  </a>`,
  styles: [`
    :host { display: block; min-width: 0; }
    .card { display: block; color: inherit; text-decoration: none; -webkit-tap-highlight-color: transparent; }
    .poster {
      position: relative; aspect-ratio: 2 / 3; border-radius: 10px; overflow: hidden;
      background: var(--cm-surface); transition: transform 0.15s ease;
    }
    .card:active .poster { transform: scale(0.97); }
    .card:focus-visible { outline: none; }
    .card:focus-visible .poster { outline: 2px solid var(--cm-gold); outline-offset: 3px; }
    img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .fallback {
      display: flex; align-items: center; justify-content: center; height: 100%;
      padding: 12px; text-align: center; font-family: var(--cm-display);
      font-weight: 700; color: var(--cm-muted);
    }
    .rating {
      position: absolute; top: 8px; left: 8px; display: inline-flex; align-items: center; gap: 3px;
      padding: 3px 8px 3px 6px; border-radius: 999px; font-size: 0.75rem; font-weight: 600;
      color: var(--cm-gold); background: rgba(20, 22, 31, 0.85);
    }
    .title {
      margin-top: 8px; font-size: 0.9rem; font-weight: 600; line-height: 1.25;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    }
    .meta {
      margin-top: 2px; font-size: 0.78rem; line-height: 1.3; color: var(--cm-muted);
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    }
    @media (prefers-reduced-motion: reduce) { .poster { transition: none; } }
  `],
})
export class MovieCardComponent {
  movie = input.required<Movie>();
  note = input<string>('');   // texte sous le titre (par défaut : l'année)
}