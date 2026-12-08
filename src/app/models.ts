export interface Movie {
  id: number;
  title: string;
  poster: string;
  year: number;
  genres: string[];
  actors: string[];
  overview?: string;
  rating?: number;    // note sur 10
  runtime?: number;   // durée en minutes
}

export interface AppUser {
  uid: string;
  nom: string;
  prenom: string;
  age: number;
  email: string;
  photo: string;
  role: 'user' | 'admin';
  active: boolean;
  createdAt: number;
  favorites?: number[];
}

// Les films créés par l'admin ont un identifiant très grand (Date.now()),
// pour ne jamais entrer en collision avec les identifiants TMDB.
export const CUSTOM_ID_MIN = 1_000_000_000;
export const isCustomId = (id: number) => id >= CUSTOM_ID_MIN;