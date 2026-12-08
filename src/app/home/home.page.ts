import { Component, inject, OnInit, signal } from '@angular/core';
import { IonContent, IonSearchbar } from '@ionic/angular';
import { MovieService } from '../services/movie.service';
import { AuthService } from '../services/auth.service';
import { CatalogService } from '../services/catalog.service';
import { MovieCardComponent } from '../components/movie-card/movie-card.component';
import { Movie } from '../models';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [IonContent, IonSearchbar, MovieCardComponent, RouterLink],
})
export class HomePage implements OnInit {
  private movies = inject(MovieService);
  private auth = inject(AuthService);
  private router = inject(Router);
  private catalogService = inject(CatalogService);
  isAdmin = signal(false);
  catalog = signal<Movie[]>([]);
  list = signal<Movie[]>([]);
  loading = signal(true);
  query = signal('');
  skeletons = Array.from({ length: 12 }, (_, i) => i);
  private timer?: any;
  private req = 0;

  ngOnInit() {
    this.load('');
    this.auth.currentProfile().then(p => this.isAdmin.set(p?.role === 'admin'));
    this.catalogService.list().then(c => this.catalog.set(c)).catch(() => {});
  }

  onSearch(ev: any) {
    const q = (ev.detail.value ?? '').trim();
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.load(q), 400);
  }

  async logout() {
    await this.auth.logout();
    this.router.navigate(['/login']);
  }


    private async load(q: string) {
    const id = ++this.req;
    const query = q.length >= 2 ? q : '';
    this.loading.set(true);
    this.query.set(query);
    let res: Movie[] = [];
    try {
      if (query) {
        // films de la base de départ d'abord, puis résultats TMDB sans doublon
        const local = this.catalog().filter(m => m.title.toLowerCase().includes(query.toLowerCase()));
        const remote = (await this.movies.search(query)).filter(m => !local.some(l => l.id === m.id));
        res = [...local, ...remote];
      } else {
        res = await this.movies.popular();
      }
    } catch { /* on affiche la liste vide */ }
    if (id !== this.req) return;   // une recherche plus récente a pris le relais
    this.list.set(res);
    this.loading.set(false);
  }
}