import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonContent, IonInput, IonButton, IonText } from '@ionic/angular';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [IonContent, IonInput, IonButton, IonText, FormsModule, RouterLink],
  template: `
  <ion-content class="ion-padding">
    <h1 class="ion-text-center">🎬 CinéMatch</h1>
    <ion-input label="Email" labelPlacement="floating" fill="outline"
      type="email" [(ngModel)]="email"></ion-input>
    <br />
    <ion-input label="Mot de passe" labelPlacement="floating" fill="outline"
      type="password" [(ngModel)]="pwd"></ion-input>
    @if (error) { <ion-text color="danger"><p>{{ error }}</p></ion-text> }
    <ion-button expand="block" (click)="login()">Connexion</ion-button>
    <ion-button expand="block" fill="clear" routerLink="/register">Créer un compte</ion-button>
  </ion-content>`,
})
export class LoginPage {
  private auth = inject(AuthService);
  private router = inject(Router);
  email = ''; pwd = ''; error = '';

  async login() {
    try {
      await this.auth.login(this.email, this.pwd);
      this.router.navigate(['/home']);
    } catch (e: any) { this.error = e.message; }
  }
}