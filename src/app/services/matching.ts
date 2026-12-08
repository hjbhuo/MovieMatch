import { AppUser, Movie } from '../models';

export const MIN_MATCH = 75;   // l'énoncé : le taux doit dépasser 75 %
export const WEIGHTS = { genres: 0.3, actors: 0.25, years: 0.15, films: 0.3 };

export interface MatchResult {
  percent: number;
  sharedGenres: string[];
  sharedActors: string[];
  sharedDecades: string[];
  commonMovies: string[];
}

export interface UserMatch extends MatchResult {
  user: AppUser;
}

type Counts = Map<string, number>;

// compte combien de fois chaque valeur apparaît dans la liste de films
function count(movies: Movie[], pick: (m: Movie) => string[]): Counts {
  const c: Counts = new Map();
  for (const m of movies) {
    for (const k of pick(m)) c.set(k, (c.get(k) ?? 0) + 1);
  }
  return c;
}

// 1 = profils identiques, 0 = rien en commun
function cosine(a: Counts, b: Counts): number {
  let dot = 0, na = 0, nb = 0;
  a.forEach((v, k) => { dot += v * (b.get(k) ?? 0); na += v * v; });
  b.forEach(v => { nb += v * v; });
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

// films communs / films au total (les deux listes confondues)
function jaccard(a: number[], b: number[]): number {
  const A = new Set(a), B = new Set(b);
  const inter = [...A].filter(x => B.has(x)).length;
  const union = A.size + B.size - inter;
  return union ? inter / union : 0;
}

const decade = (m: Movie) => (m.year ? [`${Math.floor(m.year / 10) * 10}s`] : []);

// les éléments présents chez les deux, les plus fréquents d'abord
function sharedKeys(a: Counts, b: Counts, max: number): string[] {
  return [...a.keys()]
    .filter(k => b.has(k))
    .sort((x, y) => (a.get(y) ?? 0) + (b.get(y) ?? 0) - ((a.get(x) ?? 0) + (b.get(x) ?? 0)))
    .slice(0, max);
}

export function compareMovieLists(a: Movie[], b: Movie[]): MatchResult {
  const genresA = count(a, m => m.genres), genresB = count(b, m => m.genres);
  const actorsA = count(a, m => m.actors), actorsB = count(b, m => m.actors);
  const yearsA = count(a, decade), yearsB = count(b, decade);

  const score =
    WEIGHTS.genres * cosine(genresA, genresB) +
    WEIGHTS.actors * cosine(actorsA, actorsB) +
    WEIGHTS.years * cosine(yearsA, yearsB) +
    WEIGHTS.films * jaccard(a.map(m => m.id), b.map(m => m.id));

  const idsB = new Set(b.map(m => m.id));
  return {
    percent: Math.round(score * 100),
    sharedGenres: sharedKeys(genresA, genresB, 3),
    sharedActors: sharedKeys(actorsA, actorsB, 3),
    sharedDecades: sharedKeys(yearsA, yearsB, 2),
    commonMovies: a.filter(m => idsB.has(m.id)).map(m => m.title),
  };
}