/** Dates du téléphone, au format « 2026-12-30 ». Une semaine va du lundi (0) au dimanche (6). */
export const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'] as const;
export const DAY_SHORT = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'] as const;
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const SHORT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

const pad = (n: number) => String(n).padStart(2, '0');
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** Midi évite les décalages dus au changement d'heure */
const parse = (d: string) => { const [y, m, j] = d.split('-').map(Number); return new Date(y, m - 1, j, 12); };
export const today = () => iso(new Date());
export const addDays = (d: string, n: number) => { const x = parse(d); x.setDate(x.getDate() + n); return iso(x); };
export const dow = (d: string) => (parse(d).getDay() + 6) % 7;
export const weekOf = (d: string) => Array.from({ length: 7 }, (_, i) => addDays(d, i - dow(d)));
/** Les n jours qui finissent par d */
export const lastDays = (d: string, n: number) => Array.from({ length: n }, (_, i) => addDays(d, i - n + 1));
export const daysBetween = (a: string, b: string) => Math.round((parse(b).getTime() - parse(a).getTime()) / 86400000);

const num = (d: Date) => (d.getDate() === 1 ? '1er' : String(d.getDate()));
export const dayNum = (d: string) => parse(d).getDate();
export const dayName = (d: string) => DAYS[dow(d)];
export const dayShort = (d: string) => DAY_SHORT[dow(d)];
export const dateLabel = (d: string) => { const x = parse(d); return `${num(x)} ${MONTHS[x.getMonth()]}`; };
export const dateShort = (d: string) => { const x = parse(d); return `${num(x)} ${SHORT[x.getMonth()]}`; };
export const monthShort = (d: string) => SHORT[parse(d).getMonth()];
export const monthLength = (d: string) => { const x = parse(d); return new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate(); };
/** « 14 au 20 décembre » ou « 28 décembre au 3 janvier » */
export const rangeLabel = (a: string, b: string) => (a.slice(0, 7) === b.slice(0, 7) ? `${num(parse(a))} au ${dateLabel(b)}` : `${dateLabel(a)} au ${dateLabel(b)}`);
