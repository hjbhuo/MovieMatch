import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonContent, IonInput, IonButton, IonText, IonAvatar } from '@ionic/angular';
import { AuthService } from '../../services/auth.service';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [IonContent, IonInput, IonButton, IonText, IonAvatar, FormsModule, RouterLink],
  template: `
  <ion-content class="ion-padding">
    <h2 class="ion-text-center">Créer mon compte</h2>
    <div class="ion-text-center">
      <ion-avatar style="margin:auto;width:100px;height:100px">
        <img [src]="photo || 'https://placehold.co/100'" alt="photo" />
      </ion-avatar>
    </div>
   <ion-button expand="block" fill="outline" (click)="takePhoto()">📷 Prendre une photo</ion-button>
    <ion-input label="Nom" labelPlacement="floating" fill="outline" [(ngModel)]="nom"></ion-input><br />
    <ion-input label="Prénom" labelPlacement="floating" fill="outline" [(ngModel)]="prenom"></ion-input><br />
    <ion-input label="Âge" labelPlacement="floating" fill="outline" type="number" [(ngModel)]="age"></ion-input><br />
    <ion-input label="Email" labelPlacement="floating" fill="outline" type="email" [(ngModel)]="email"></ion-input><br />
    <ion-input label="Mot de passe (6 caractères min.)" labelPlacement="floating" fill="outline"
      type="password" [(ngModel)]="pwd"></ion-input>
    @if (error) { <ion-text color="danger"><p>{{ error }}</p></ion-text> }
    <ion-button expand="block" (click)="register()">Créer mon compte</ion-button>
    <ion-button expand="block" fill="clear" routerLink="/login">J'ai déjà un compte</ion-button>
  </ion-content>`,
})
export class RegisterPage {
  private auth = inject(AuthService);
  private router = inject(Router);
  nom = ''; prenom = ''; age = 18; email = ''; pwd = ''; photo = ''; error = '';

  async register() {
    try {
      await this.auth.register(this.email, this.pwd,
        { nom: this.nom, prenom: this.prenom, age: this.age, photo: this.photo });
      this.router.navigate(['/home']);
    } catch (e: any) { this.error = e.message; }
  }

  async takePhoto() {
  try {
    const img = await Camera.getPhoto({
      quality: 40,
      width: 300,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Camera,
    });
    this.photo = img.dataUrl ?? '';
  } catch {
    // l'utilisateur a annulé
  }
}
}
