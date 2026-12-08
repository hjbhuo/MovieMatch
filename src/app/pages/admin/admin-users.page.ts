import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonSpinner, IonToggle,
} from '@ionic/angular';
import { AdminService } from '../../services/admin.service';
import { AppUser } from '../../models';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonSpinner,
            IonToggle, RouterLink],
  template: `
  <ion-header class="ion-no-border">
    <ion-toolbar>
      <ion-buttons slot="start"><ion-back-button defaultHref="/home" text=""></ion-back-button></ion-buttons>
      <ion-title>Utilisateurs</ion-title>
    </ion-toolbar>
  </ion-header>

  <ion-content>
    <p class="intro">Un compte désactivé ne peut plus se connecter. <a routerLink="/admin/movies">Gérer les films</a></p>

    @if (loading()) {
      <div class="center"><ion-spinner></ion-spinner></div>
    } @else if (error()) {
      <p class="empty">{{ error() }}</p>
    } @else {
      <div class="list">
        @for (u of users(); track u.uid) {
          <div class="user">
            @if (u.photo) { <img class="avatar" [src]="u.photo" alt="" /> }
            @else { <div class="avatar initial">{{ (u.prenom || '?').charAt(0) }}</div> }
            <div class="who">
              <strong>{{ u.prenom }} {{ u.nom }}</strong>
              <span>{{ u.age }} ans @if (u.role === 'admin') { · admin }</span>
            </div>
            <ion-toggle [checked]="u.active" [disabled]="u.role === 'admin'"
              (ionChange)="setActive(u, $event.detail.checked)"></ion-toggle>
          </div>
        }
      </div>
    }
  </ion-content>`,
  styles: [`
    .intro { margin: 8px 16px 16px; color: var(--cm-muted); }
    .intro a { color: var(--cm-gold); }
    .empty { margin: 32px 16px; color: var(--cm-muted); }
    .center { display: flex; justify-content: center; padding-top: 30vh; }
    .list { display: grid; gap: 10px; padding: 0 16px 32px; max-width: 640px; margin: 0 auto; }
    .user { display: flex; align-items: center; gap: 12px; background: var(--cm-surface); border-radius: 12px; padding: 12px; }
    .avatar { width: 44px; height: 44px; border-radius: 50%; object-fit: cover; flex: none; }
    .initial { display: flex; align-items: center; justify-content: center; background: var(--cm-line); font-weight: 700; }
    .who { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .who span { font-size: 0.85rem; color: var(--cm-muted); overflow: hidden; text-overflow: ellipsis; }
  `],
})
export class AdminUsersPage implements OnInit {
  private admin = inject(AdminService);

  users = signal<AppUser[]>([]);
  loading = signal(true);
  error = signal('');

  async ngOnInit() {
    try {
      this.users.set(await this.admin.listUsers());
    } catch {
      this.error.set('Impossible de charger les utilisateurs.');
    }
    this.loading.set(false);
  }

  async setActive(u: AppUser, active: boolean) {
    if (u.active === active) return;
    try {
      await this.admin.setActive(u.uid, active);
      this.users.update(list => list.map(x => (x.uid === u.uid ? { ...x, active } : x)));
    } catch {
      this.error.set('La modification a échoué.');
    }
  }
}