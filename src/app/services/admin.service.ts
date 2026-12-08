import { Injectable, inject } from '@angular/core';
import { Firestore, collection, doc, getDocs, updateDoc } from '@angular/fire/firestore';
import { AppUser } from '../models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private db = inject(Firestore);

  async listUsers(): Promise<AppUser[]> {
    const snap = await getDocs(collection(this.db, 'users'));
    return snap.docs
      .map(d => ({ ...d.data(), uid: d.id }) as AppUser)
      .sort((a, b) => (a.nom ?? '').localeCompare(b.nom ?? ''));
  }

  // on désactive, on ne supprime jamais
  setActive(uid: string, active: boolean) {
    return updateDoc(doc(this.db, 'users', uid), { active });
  }
}