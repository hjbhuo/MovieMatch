import { Injectable, signal } from '@angular/core';
import { createUserWithEmailAndPassword, deleteUser, getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc, getFirestore, onSnapshot, setDoc } from 'firebase/firestore';

export type Role = 'user' | 'admin';

export interface Inscription {
  firstName: string;
  lastName: string;
  age: number;
  email: string;
  password: string;
  photo: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = getAuth();
  private db = getFirestore();
  readonly role = signal<Role | null>(null);

  constructor() {
    let stop: (() => void) | undefined;
    onAuthStateChanged(this.auth, user => {
      stop?.();
      this.role.set(null);
      if (user) {
        stop = onSnapshot(doc(this.db, 'users', user.uid), s => this.role.set(this.versRole(s.data())));
      }
    });
  }

  async register({ email, password, ...profil }: Inscription): Promise<void> {
    const { user } = await createUserWithEmailAndPassword(this.auth, email, password);
    try {
      await setDoc(doc(this.db, 'users', user.uid), { ...profil, email, role: 'user', actif: true });
    } catch (e) {
      await deleteUser(user); // évite un compte sans profil
      throw e;
    }
  }

  async login(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(this.auth, email, password);
    if (!(await this.roleActuel())) {
      await signOut(this.auth);
      throw new Error('compte-desactive');
    }
  }

  logout(): Promise<void> {
    return signOut(this.auth);
  }

  async roleActuel(): Promise<Role | null> {
    await this.auth.authStateReady();
    const user = this.auth.currentUser;
    if (!user) return null;
    return this.versRole((await getDoc(doc(this.db, 'users', user.uid))).data());
  }

  private versRole(data?: Record<string, any>): Role | null {
    if (!data || data['actif'] === false) return null;
    return data['role'] === 'admin' ? 'admin' : 'user';
  }
}