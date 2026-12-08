import { Component, OnInit, inject, signal } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonSpinner,
} from '@ionic/angular';
import { MIN_MATCH, UserMatch } from '../../services/matching';
import { AuthService } from '../../services/auth.service';
import { MatchingService } from '../../services/matching.service';

@Component({
  selector: 'app-matches',
  standalone: true,
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonSpinner],
  template: `
  <ion-header class="ion-no-border">
    <ion-toolbar>
      <ion-buttons slot="start"><ion-back-button defaultHref="/home" text=""></ion-back-button></ion-buttons>
      <ion-title>Correspondances</ion-title>
    </ion-toolbar>
  </ion-header>

  <ion-content>
    <p class="intro">Utilisateurs dont les goûts correspondent aux vôtres à plus de {{ min }} %.</p>

    @if (loading()) {
      <div class="center"><ion-spinner></ion-spinner></div>
    } @else if (error()) {
      <p class="empty">{{ error() }}</p>
    } @else if (matches().length === 0) {
      <p class="empty">Aucune correspondance pour le moment. Ajoutez des films à vos favoris pour trouver des profils proches.</p>
    } @else {
      <div class="list">
        @for (m of matches(); track m.user.uid) {
          <article class="match">
            <div class="top">
              @if (m.user.photo) {
                <img class="avatar" [src]="m.user.photo" alt="" />
              } @else {
                <div class="avatar initial">{{ m.user.prenom.charAt(0) }}</div>
              }
              <div class="who">
                <h3>{{ m.user.prenom }} {{ m.user.nom }}</h3>
                <span>{{ m.user.age }} ans</span>
              </div>
              <div class="percent">{{ m.percent }}<small>%</small></div>
            </div>

            <div class="bar"><span [style.width.%]="m.percent"></span></div>

            <dl>
              @if (m.commonMovies.length) { <dt>Films en commun</dt><dd>{{ m.commonMovies.join(', ') }}</dd> }
              @if (m.sharedGenres.length) { <dt>Genres</dt><dd>{{ m.sharedGenres.join(', ') }}</dd> }
              @if (m.sharedActors.length) { <dt>Acteurs</dt><dd>{{ m.sharedActors.join(', ') }}</dd> }
              @if (m.sharedDecades.length) { <dt>Époque</dt><dd>{{ m.sharedDecades.join(', ') }}</dd> }
            </dl>
          </article>
        }
      </div>
    }
  </ion-content>`,
  styles: [`
    .intro { margin: 8px 16px 16px; color: var(--cm-muted); }
    .empty { margin: 32px 16px; color: var(--cm-muted); }
    .center { display: flex; justify-content: center; padding-top: 30vh; }

    .list { display: grid; gap: 12px; padding: 0 16px 32px; max-width: 640px; margin: 0 auto; }
    .match { background: var(--cm-surface); border-radius: 14px; padding: 16px; }
    .top { display: flex; align-items: center; gap: 12px; }
    .avatar { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; flex: none; }
    .initial {
      display: flex; align-items: center; justify-content: center;
      background: var(--cm-line); font-family: var(--cm-display); font-weight: 700; font-size: 1.2rem;
    }
    .who { flex: 1; min-width: 0; }
    h3 { margin: 0; font-size: 1rem; font-weight: 700; }
    .who span { font-size: 0.85rem; color: var(--cm-muted); }
    .percent { font-family: var(--cm-display); font-size: 2rem; font-weight: 800; color: var(--cm-gold); line-height: 1; }
    .percent small { font-size: 1rem; margin-left: 2px; }

    .bar { height: 6px; border-radius: 999px; background: var(--cm-line); margin: 14px 0; overflow: hidden; }
    .bar span { display: block; height: 100%; background: var(--cm-gold); border-radius: 999px; }

    dl { margin: 0; display: grid; grid-template-columns: 110px 1fr; gap: 6px 12px; font-size: 0.9rem; }
    dt { color: var(--cm-muted); }
    dd { margin: 0; }
  `],
})
export class MatchesPage implements OnInit {
  private auth = inject(AuthService);
  private matching = inject(MatchingService);

  min = MIN_MATCH;
  matches = signal<UserMatch[]>([]);
  loading = signal(true);
  error = signal('');

  async ngOnInit() {
    try {
      const me = await this.auth.currentProfile();
      this.matches.set(me ? await this.matching.findMatches(me) : []);
    } catch {
      this.error.set('Impossible de charger les correspondances.');
    }
    this.loading.set(false);
  }
}