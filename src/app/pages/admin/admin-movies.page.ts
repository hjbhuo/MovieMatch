import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonSearchbar,
} from '@ionic/angular';
import { MovieService } from '../../services/movie.service';
import { CatalogService } from '../../services/catalog.service';
import { Movie, isCustomId } from '../../models';

@Component({
  selector: 'app-admin-movies',
  standalone: true,
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonSearchbar, RouterLink],
  template: `
  <ion-header class="ion-no-border">
    <ion-toolbar>
      <ion-buttons slot="start"><ion-back-button defaultHref="/home" text=""></ion-back-button></ion-buttons>
      <ion-title>Films</ion-title>
    </ion-toolbar>
  </ion-header>

  <ion-content>
    <p class="intro">Recherchez un film et ajoutez-le à la base de départ. <a routerLink="/admin/users">Gérer les utilisateurs</a></p>
    <a class="create" routerLink="/admin/movies/new">Créer un film hors TMDB</a>    <ion-searchbar class="search" placeholder="Rechercher un film à ajouter" debounce="400"
      (ionInput)="onSearch($event)"></ion-searchbar>

    @if (message()) { <p class="msg">{{ message() }}</p> }

    @if (results().length) {
      <h2>Résultats</h2>
      <div class="list">
        @for (m of results(); track m.id) {
          <div class="item">
            <div class="t"><strong>{{ m.title }}</strong><span>{{ m.year || '' }}</span></div>
            @if (inCatalog(m.id)) { <span class="done">Ajouté ✓</span> }
            @else { <button (click)="add(m)">Ajouter</button> }
          </div>
        }
      </div>
    }

    <h2>Base de départ ({{ catalog().length }})</h2>
    @if (catalog().length === 0) {
      <p class="empty">Aucun film ajouté pour le moment.</p>
    } @else {
      <div class="list">
        @for (m of catalog(); track m.id) {
          <div class="item">
            <div class="t"><strong>{{ m.title }}</strong><span>{{ m.year || '' }}@if (isCustom(m.id)) { · film personnalisé }</span></div>
            <button class="danger" (click)="remove(m.id)">Retirer</button>
          </div>
        }
      </div>
    }
  </ion-content>`,
  styles: [`
    .intro { margin: 8px 16px 12px; color: var(--cm-muted); }
    .intro a { color: var(--cm-gold); }
    .search { padding: 0 12px; --background: var(--cm-surface); --border-radius: 12px; --box-shadow: none; }
    .msg { margin: 8px 16px; color: var(--cm-gold); }
    .empty { margin: 8px 16px; color: var(--cm-muted); }
    h2 { margin: 24px 16px 8px; font-size: 1.1rem; }
    .list { display: grid; gap: 8px; padding: 0 16px 24px; max-width: 640px; margin: 0 auto; }
    .item { display: flex; align-items: center; gap: 12px; background: var(--cm-surface); border-radius: 12px; padding: 10px 12px; }
    .t { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .t span { font-size: 0.85rem; color: var(--cm-muted); }
    button { padding: 6px 14px; border-radius: 999px; border: 1px solid var(--cm-gold); background: transparent; color: var(--cm-gold); font-weight: 600; cursor: pointer; }
    button.danger { border-color: var(--cm-line); color: var(--cm-muted); }
    .done { color: var(--cm-muted); font-size: 0.9rem; }
        .create {
      display: inline-block; margin: 0 16px 12px; padding: 8px 16px; border-radius: 999px;
      background: var(--cm-gold); color: var(--cm-gold-ink); font-weight: 600; text-decoration: none;
    }
  `],
})
export class AdminMoviesPage implements OnInit {
  private movies = inject(MovieService);
  private catalogService = inject(CatalogService);

  isCustom = isCustomId;
  results = signal<Movie[]>([]);
  catalog = signal<Movie[]>([]);
  message = signal('');

  async ngOnInit() { await this.refresh(); }

  private async refresh() {
    this.catalog.set(await this.catalogService.list());
  }

  inCatalog(id: number) {
    return this.catalog().some(m => m.id === id);
  }

  async onSearch(ev: any) {
    const q = (ev.detail.value ?? '').trim();
    if (q.length < 2) { this.results.set([]); return; }
    try {
      this.results.set((await this.movies.search(q)).slice(0, 10));
    } catch {
      this.message.set('Recherche impossible (clé TMDB ?).');
    }
  }

  async add(m: Movie) {
    try {
      const full = await this.movies.details(m.id);   // avec les acteurs, pour le matching
      await this.catalogService.add(full);
      this.message.set(`« ${m.title} » ajouté.`);
      await this.refresh();
    } catch {
      this.message.set('Ajout impossible.');
    }
  }

  async remove(id: number) {
    await this.catalogService.remove(id);
    await this.refresh();
  }
}