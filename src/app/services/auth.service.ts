import { Injectable, inject } from '@angular/core';
import { Auth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
         signOut, user } from '@angular/fire/auth';
import { Firestore, doc, setDoc, getDoc } from '@angular/fire/firestore';
import { firstValueFrom } from 'rxjs';
import { AppUser } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = inject(Auth);
  private db = inject(Firestore);
  user$ = user(this.auth);

  async register(email: string, pwd: string,
                 data: Pick<AppUser, 'nom' | 'prenom' | 'age' | 'photo'>) {
    const cred = await createUserWithEmailAndPassword(this.auth, email, pwd);
    await setDoc(doc(this.db, 'users', cred.user.uid), {
      ...data, role: 'user', active: true, favorites: [],
    });
  }

  async login(email: string, pwd: string) {
    const cred = await signInWithEmailAndPassword(this.auth, email, pwd);
    const profile = await this.getProfile(cred.user.uid);
    if (!profile?.active) {                       // utilisateur désactivé par l'admin
      await signOut(this.auth);
      throw new Error('Compte désactivé par l’administrateur');
    }
  }

  async getProfile(uid: string): Promise<AppUser | null> {
    const snap = await getDoc(doc(this.db, 'users', uid));
    return snap.exists() ? ({ uid, ...snap.data() } as AppUser) : null;
  }

  async currentProfile(): Promise<AppUser | null> {
    const u = await firstValueFrom(this.user$);
    return u ? this.getProfile(u.uid) : null;
  }

  logout() { return signOut(this.auth); }
}