import { compareMovieLists, MIN_MATCH } from './matching';
import { Movie } from '../models';

const film = (id: number, title: string, year: number, genres: string[], actors: string[]): Movie =>
  ({ id, title, poster: '', year, genres, actors });

const darkKnight = film(155, 'The Dark Knight', 2008, ['Action', 'Crime', 'Drame'],
  ['Christian Bale', 'Heath Ledger', 'Michael Caine']);
const batmanBegins = film(272, 'Batman Begins', 2005, ['Action', 'Crime', 'Drame'],
  ['Christian Bale', 'Michael Caine', 'Liam Neeson']);
const inception = film(27205, 'Inception', 2010, ['Action', 'Science-Fiction', 'Aventure'],
  ['Leonardo DiCaprio', 'Joseph Gordon-Levitt', 'Michael Caine']);
const interstellar = film(157336, 'Interstellar', 2014, ['Aventure', 'Drame', 'Science-Fiction'],
  ['Matthew McConaughey', 'Anne Hathaway', 'Michael Caine']);
const toyStory = film(862, 'Toy Story', 1995, ['Animation', 'Familial', 'Comédie'], ['Tom Hanks', 'Tim Allen']);
const shrek = film(808, 'Shrek', 2001, ['Animation', 'Comédie', 'Familial'], ['Mike Myers', 'Eddie Murphy']);

const me = [darkKnight, batmanBegins, inception, interstellar];

describe('compareMovieLists', () => {
  it('donne 100 % pour des listes identiques', () => {
    expect(compareMovieLists(me, me).percent).toBe(100);
  });

  it('dépasse le seuil pour des goûts très proches avec des films en commun', () => {
    expect(compareMovieLists(me, [darkKnight, inception, interstellar]).percent).toBeGreaterThan(MIN_MATCH);
  });

  it('reste sous le seuil si aucun film n’est en commun', () => {
    expect(compareMovieLists([darkKnight, inception], [batmanBegins, interstellar]).percent).toBeLessThan(MIN_MATCH);
  });

  it('donne un score très bas pour des goûts opposés', () => {
    expect(compareMovieLists(me, [toyStory, shrek]).percent).toBeLessThan(20);
  });

  it('renvoie 0 quand une liste est vide', () => {
    expect(compareMovieLists(me, []).percent).toBe(0);
  });

  it('liste les éléments en commun', () => {
    const r = compareMovieLists(me, [darkKnight, inception, interstellar]);
    expect(r.commonMovies).toContain('The Dark Knight');
    expect(r.sharedActors).toContain('Michael Caine');
  });
});