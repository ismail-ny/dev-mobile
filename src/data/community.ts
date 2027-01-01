import type { ImgName } from '../images';

/** Contenu d'exemple de la communauté, en attendant le serveur. Aucune donnée personnelle de l'utilisateur ici. */
export type Comment = { who: string; text: string; me?: boolean };
export type Post = {
  id: string; who: string; img?: ImgName; when: string; text: string; photo?: ImgName; pos?: [string, string];
  stats?: [string, string][]; likes: number; liked: boolean; comments: number; shown: Comment[]; reported?: boolean;
};
export const POSTS: Post[] = [
  { id: 'p1', who: 'Anas R.', img: 'n_homme', when: 'Aujourd’hui, 08:12 · Course à pied', text: 'Première sortie de 8 km sans marcher. Le vent était de face au retour, mais ça passe !', photo: 'course', pos: ['50%', '60%'],
    stats: [['8 km', 'distance'], ['52 min', 'durée'], ['6:30', 'min / km']], likes: 23, liked: false, comments: 5, shown: [] },
  { id: 'p2', who: 'Salma E.', img: 'n_femme', when: 'Hier, 17:40', text: 'Ma collation d’après séance : yaourt nature, myrtilles, amandes et cajou.', photo: 'yaourt', likes: 17, liked: false, comments: 3, shown: [] },
];
export type Tile = { id: string; img: ImgName; h: number; title: string; who: string; likes: number; kind: 'Recettes' | 'Séances' | 'Courses à pied'; pos?: [string, string]; col: 0 | 1 };
export const DISCOVER: Tile[] = [
  { id: 't1', img: 'saumon', h: 190, title: 'Saumon grillé et brocoli', who: 'Salma E.', likes: 31, kind: 'Recettes', col: 0 },
  { id: 't2', img: 'rowing', h: 130, title: 'Mon tirage haltère', who: 'Nora A.', likes: 12, kind: 'Séances', pos: ['60%', '30%'], col: 0 },
  { id: 't3', img: 'avoine', h: 190, title: 'Avoine et fraises', who: 'Inès M.', likes: 22, kind: 'Recettes', col: 0 },
  { id: 't4', img: 'pompes', h: 120, title: '50 pompes sans pause', who: 'Hamza B.', likes: 19, kind: 'Séances', col: 0 },
  { id: 't5', img: 'planche', h: 125, title: 'Jour 11 de gainage', who: 'Lina F.', likes: 15, kind: 'Séances', pos: ['30%', '50%'], col: 1 },
  { id: 't6', img: 'tajine', h: 200, title: 'Tajine du dimanche', who: 'Yassine T.', likes: 40, kind: 'Recettes', col: 1 },
  { id: 't7', img: 'course', h: 125, title: 'Au bord de l’eau', who: 'Anas R.', likes: 24, kind: 'Courses à pied', pos: ['60%', '60%'], col: 1 },
  { id: 't8', img: 'poulet', h: 185, title: 'Poulet pour la semaine', who: 'Mehdi L.', likes: 27, kind: 'Recettes', col: 1 },
];
export type Person = { id: string; name: string; img?: ImgName; sub: string; state: 'request' | 'friend' | 'suggestion' | 'following' | 'refused' };
export const PEOPLE: Person[] = [
  { id: 'ines', name: 'Inès M.', img: 'n_femme2', sub: 'Condition physique', state: 'suggestion' },
  { id: 'anas', name: 'Anas R.', img: 'n_homme', sub: 'Course à pied', state: 'suggestion' },
  { id: 'salma', name: 'Salma E.', img: 'n_femme', sub: 'Condition physique', state: 'suggestion' },
  { id: 'yassine', name: 'Yassine T.', sub: 'Maintien', state: 'suggestion' },
  { id: 'lina', name: 'Lina F.', sub: 'Perte de poids · Casablanca', state: 'suggestion' },
  { id: 'hamza', name: 'Hamza B.', sub: 'Prise de masse · Rabat', state: 'suggestion' },
  { id: 'nora', name: 'Nora A.', sub: 'Maintien · Casablanca', state: 'suggestion' },
];
export type Challenge = { id: string; img: ImgName; pos?: [string, string]; name: string; rule: string; dates: string; value: number; max: number; unit: string; badge: string; joined: boolean; teaser: string; step: number };
export const CHALLENGES: Challenge[] = [
  { id: 'gainage', img: 'planche', pos: ['30%', '50%'], name: '30 jours de gainage', rule: '45 secondes par jour, sans pause', dates: '30 jours, à ton rythme', value: 0, max: 30, unit: 'jours', badge: 'Tronc solide', joined: false, teaser: '30 jours', step: 1 },
  { id: 'km', img: 'course', pos: ['60%', '60%'], name: '40 km en un mois', rule: 'Course ou marche rapide, tous les trajets comptent', dates: 'Un mois, à ton rythme', value: 0, max: 40, unit: 'km', badge: 'Endurant', joined: false, teaser: 'Un mois', step: 1 },
  { id: 'quatre', img: 'bench', pos: ['65%', '50%'], name: '4 séances par semaine', rule: 'Quatre séances terminées chaque semaine', dates: '4 semaines, à ton rythme', value: 0, max: 16, unit: 'séances', badge: 'Régulier', joined: false, teaser: '4 semaines', step: 1 },
  { id: 'petitdej', img: 'yaourt', name: '7 petits-déjeuners notés', rule: 'Un petit-déjeuner noté chaque jour', dates: '7 jours, quand tu veux', value: 0, max: 7, unit: 'jours', badge: 'Bon départ', joined: false, teaser: '7 jours · quand tu veux', step: 1 },
  { id: 'pompes', img: 'pompes', name: '500 pompes', rule: '500 pompes en un mois, en autant de fois que tu veux', dates: 'Un mois, à ton rythme', value: 0, max: 500, unit: 'pompes', badge: 'Bras forts', joined: false, teaser: 'Un mois', step: 10 },
];
