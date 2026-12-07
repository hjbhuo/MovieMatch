
import { Component } from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonAvatar,
  IonButton,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonCard,
  IonCardContent
} from '@ionic/angular';

import { addIcons } from 'ionicons';

import {
  personOutline,
  mailOutline,
  createOutline,
  heartOutline,
  timeOutline,
  settingsOutline,
  notificationsOutline,
  lockClosedOutline,
  logOutOutline,
  chevronForwardOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonAvatar,
    IonButton,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonCard,
    IonCardContent
  ]
})
export class ProfilePage {

  constructor() {
    addIcons({
      personOutline,
      mailOutline,
      createOutline,
      heartOutline,
      timeOutline,
      settingsOutline,
      notificationsOutline,
      lockClosedOutline,
      logOutOutline,
      chevronForwardOutline
    });
  }

}
