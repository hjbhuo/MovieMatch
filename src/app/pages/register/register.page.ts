import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonIcon, IonInput, IonInputPasswordToggle, IonSpinner } from '@ionic/angular';
import { Camera, CameraDirection, CameraResultType, CameraSource } from '@capacitor/camera';
import { addIcons } from 'ionicons';
import { camera, person } from 'ionicons/icons';

/** Vérifie que "mot de passe" et "confirmation" sont identiques. */
function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  const p = group.get('password')?.value;
  const c = group.get('confirm')?.value;
  return p && c && p !== c ? { mismatch: true } : null;
}

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  imports: [ReactiveFormsModule, RouterLink, IonContent, IonInput, IonInputPasswordToggle, IonButton, IonIcon, IonSpinner],
})
export class RegisterPage {
  private fb = inject(FormBuilder);
  private router = inject(Router);

  form = this.fb.group(
    {
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      age: [null as number | null, [Validators.required, Validators.min(1), Validators.max(120)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirm: ['', [Validators.required]],
    },
    { validators: passwordsMatch },
  );

  photo = signal<string | null>(null);
  photoMissing = signal(false);
  loading = signal(false);
  error = signal('');

  constructor() {
    addIcons({ camera, person });
  }

  async takePhoto(): Promise<void> {
    try {
      const result = await Camera.getPhoto({
        quality: 60,
        width: 320, // petite taille : la photo sera stockée dans Firestore
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
        direction: CameraDirection.Front,
      });
      if (result.dataUrl) {
        this.photo.set(result.dataUrl);
        this.photoMissing.set(false);
      }
    } catch {
      // l'utilisateur a annulé ou refusé la permission : on ne fait rien
    }
  }

  async submit(): Promise<void> {
    Object.values(this.form.controls).forEach((c) => {
      c.markAsTouched();
      c.updateValueAndValidity();
    });
    this.photoMissing.set(!this.photo());
    if (this.form.invalid || !this.photo()) return;

    this.loading.set(true);
    this.error.set('');
    // TODO (étape Firebase) : remplacer par AuthService.register({...})
    await new Promise((r) => setTimeout(r, 500));
    this.loading.set(false);
    await this.router.navigateByUrl('/tabs/movies', { replaceUrl: true });
  }
}