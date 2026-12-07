import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonInput, IonInputPasswordToggle, IonSpinner } from '@ionic/angular';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  imports: [ReactiveFormsModule, RouterLink, IonContent, IonInput, IonInputPasswordToggle, IonButton, IonSpinner],
})
export class LoginPage {
  private fb = inject(FormBuilder);
  private router = inject(Router);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  loading = signal(false);
  error = signal('');

  async submit(): Promise<void> {
    // Force l'affichage des messages d'erreur sur tous les champs
    Object.values(this.form.controls).forEach((c) => {
      c.markAsTouched();
      c.updateValueAndValidity();
    });
    if (this.form.invalid) return;

    this.loading.set(true);
    this.error.set('');
    // TODO (étape Firebase) : remplacer par AuthService.login(email, password)
    await new Promise((r) => setTimeout(r, 500));
    this.loading.set(false);
    await this.router.navigateByUrl('/tabs/movies', { replaceUrl: true });
  }
}