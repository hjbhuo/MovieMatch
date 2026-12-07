import { Component, inject } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { filmOutline, heartOutline, peopleOutline, personCircleOutline, shieldCheckmarkOutline } from 'ionicons/icons';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-tabs',
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="movies">
          <ion-icon name="film-outline"></ion-icon>
          <ion-label>Films</ion-label>
        </ion-tab-button>

        @if (auth.role() === 'user') {
          <ion-tab-button tab="favorites">
            <ion-icon name="heart-outline"></ion-icon>
            <ion-label>Favoris</ion-label>
          </ion-tab-button>
          <ion-tab-button tab="matching">
            <ion-icon name="people-outline"></ion-icon>
            <ion-label>Matching</ion-label>
          </ion-tab-button>
        }

        @if (auth.role() === 'admin') {
          <ion-tab-button tab="admin">
            <ion-icon name="shield-checkmark-outline"></ion-icon>
            <ion-label>Admin</ion-label>
          </ion-tab-button>
        }

        <ion-tab-button tab="profile">
          <ion-icon name="person-circle-outline"></ion-icon>
          <ion-label>Profil</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class TabsPage {
  readonly auth = inject(AuthService);

  constructor() {
    addIcons({ filmOutline, heartOutline, peopleOutline, personCircleOutline, shieldCheckmarkOutline });
  }
}