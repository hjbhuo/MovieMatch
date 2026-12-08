import { Injectable, inject } from '@angular/core';
import { Firestore, collection, deleteDoc, doc, getDocs, setDoc, getDoc } from '@angular/fire/firestore';
import { Movie } from '../models';

// Films ajoutés par l'administrateur (collection Firestore "movies")
@Injectable({ providedIn: 'root' })
export class CatalogService {
  private db = inject(Firestore);

  async list(): Promise<Movie[]> {
    const snap = await getDocs(collection(this.db, 'movies'));
    return snap.docs.map(d => d.data() as Movie);
  }

  add(movie: Movie) {
    // Firestore refuse les champs "undefined" : on les retire
    const clean = JSON.parse(JSON.stringify(movie));
    return setDoc(doc(this.db, 'movies', String(movie.id)), clean);
  }

  remove(id: number) {
    return deleteDoc(doc(this.db, 'movies', String(id)));
  }

  async get(id: number): Promise<Movie | null> {
    const snap = await getDoc(doc(this.db, 'movies', String(id)));
    return snap.exists() ? (snap.data() as Movie) : null;
  }
}