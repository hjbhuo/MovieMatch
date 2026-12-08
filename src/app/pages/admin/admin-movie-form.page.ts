import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent,
  IonInput, IonTextarea, IonButton,
} from '@ionic/angular';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { MovieService } from '../../services/movie.service';
import { CatalogService } from '../../services/catalog.service';
import { Movie } from '../../models';

@Component({
  selector: 'app-admin-movie-form',
  standalone: true,
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent,
            IonInput, IonTextarea, IonButton, FormsModule],
  template: `
  <ion-header class="ion-no-border">
    <ion-toolbar>
      <ion-buttons slot="start"><ion-back-button defaultHref="/admin/movies" text=""></ion-back-button></ion-buttons>
      <ion-title>Nouveau film</ion-title>
    </ion-toolbar>
  </ion-header>

  <ion-content class="ion-padding">
    <div class="form">
      <button type="button" class="poster-box" (click)="pickPoster()">
        @if (poster) { <img [src]="poster" alt="Affiche du film" /> }
        @else { <span>Ajouter une affiche</span> }
      </button>
      @if (poster) { <button type="button" class="link" (click)="poster = ''">Retirer l'affiche</button> }

      <ion-input label="Titre *" labelPlacement="floating" fill="outline" [(ngModel)]="title"></ion-input>
      <ion-input label="Année de sortie *" labelPlacement="floating" fill="outline" type="number" [(ngModel)]="year"></ion-input>
      <ion-input label="Durée (minutes)" labelPlacement="floating" fill="outline" type="number" [(ngModel)]="runtime"></ion-input>

      <div>
        <h2>Genres *</h2>
        <div class="chips">
          @for (g of allGenres(); track g) {
            <button type="button" class="chip" [class.on]="selected().includes(g)" (click)="toggleGenre(g)">{{ g }}</button>
          }
        </div>
      </div>

      <ion-textarea label="Acteurs (séparés par des virgules)" labelPlacement="floating" fill="outline"
        [autoGrow]="true" [(ngModel)]="actors"></ion-textarea>
      <ion-textarea label="Synopsis" labelPlacement="floating" fill="outline"
        [autoGrow]="true" [rows]="4" [(ngModel)]="overview"></ion-textarea>

      @if (error()) { <p class="error">{{ error() }}</p> }

      <ion-button expand="block" (click)="save()" [disabled]="saving()">
        {{ saving() ? 'Enregistrement…' : 'Enregistrer le film' }}
      </ion-button>
    </div>
  </ion-content>`,
  styles: [`
    .form { display: grid; gap: 16px; max-width: 560px; margin: 0 auto; padding-bottom: 24px; }
    .poster-box {
      width: 150px; aspect-ratio: 2 / 3; margin: 0 auto; border-radius: 10px; overflow: hidden; cursor: pointer;
      display: flex; align-items: center; justify-content: center; padding: 0;
      background: var(--cm-surface); color: var(--cm-muted); border: 1px dashed var(--cm-line);
    }
    .poster-box img { width: 100%; height: 100%; object-fit: cover; }
    .link { justify-self: center; background: none; border: 0; color: var(--cm-muted); cursor: pointer; text-decoration: underline; }
    h2 { margin: 0 0 8px; font-size: 1rem; }
    .chips { display: flex; flex-wrap: wrap; gap: 8px; }
    .chip {
      padding: 6px 14px; border-radius: 999px; cursor: pointer;
      background: transparent; color: var(--cm-text); border: 1px solid var(--cm-line);
    }
    .chip.on { color: var(--cm-gold-ink); background: var(--cm-gold); border-color: var(--cm-gold); font-weight: 600; }
    .error { margin: 0; color: var(--ion-color-danger); }
  `],
})
export class AdminMovieFormPage implements OnInit {
  private movies = inject(MovieService);
  private catalog = inject(CatalogService);
  private router = inject(Router);

  title = '';
  year: number | string = new Date().getFullYear();
  runtime: number | string = '';
  actors = '';
  overview = '';
  poster = '';

  allGenres = signal<string[]>([]);
  selected = signal<string[]>([]);
  error = signal('');
  saving = signal(false);

  async ngOnInit() {
    try {
      this.allGenres.set(await this.movies.genres());
    } catch {
      this.error.set('Impossible de charger les genres (clé TMDB ?).');
    }
  }

  toggleGenre(g: string) {
    this.selected.update(list => (list.includes(g) ? list.filter(x => x !== g) : [...list, g]));
  }

  // galerie ou caméra ; l'image est réduite pour rester petite dans Firestore
  async pickPoster() {
    try {
      const img = await Camera.getPhoto({
        quality: 60,
        width: 400,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Prompt,
      });
      this.poster = img.dataUrl ?? '';
    } catch {
      // annulé par l'utilisateur
    }
  }

  async save() {
    this.error.set('');
    const title = this.title.trim();
    const year = Number(this.year);
    const maxYear = new Date().getFullYear() + 5;

    if (!title) { this.error.set('Le titre est obligatoire.'); return; }
    if (!Number.isInteger(year) || year < 1888 || year > maxYear) {
      this.error.set(`L’année doit être comprise entre 1888 et ${maxYear}.`);
      return;
    }
    if (this.selected().length === 0) { this.error.set('Choisissez au moins un genre.'); return; }

    const actors = [...new Set(this.actors.split(/[,\n]/).map(a => a.trim()).filter(Boolean))];

    const movie: Movie = {
      id: Date.now(),                       // identifiant hors plage TMDB
      title,
      poster: this.poster,
      year,
      genres: this.selected(),
      actors,
      overview: this.overview.trim(),
      runtime: Number(this.runtime) || undefined,
    };

    this.saving.set(true);
    try {
      await this.catalog.add(movie);
      await this.router.navigate(['/admin/movies']);
    } catch {
      this.error.set('Enregistrement impossible (êtes-vous connecté en administrateur ?).');
    }
    this.saving.set(false);
  }
}