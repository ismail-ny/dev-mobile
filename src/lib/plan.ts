import { EXERCISES, type Exercise, type Gear, type Workout, type WorkoutLine } from '../data/exercises';
import { food } from '../data/foods';
import { recipe, type MealIndex } from '../data/recipes';
import { bmi, itemsTotals, type Item, type Totals } from './calc';
import type { Filter } from './exclusions';

export type Goal = 'Perte de poids' | 'Prise de masse' | 'Maintien' | 'Condition physique';
export type Level = 'débutant' | 'intermédiaire' | 'avancé';
export type Sex = 'Femme' | 'Homme' | null;
export type Body = { age: number; sex: Sex; height: number; weight: number; target: number; goal: Goal; days: number };
export type Targets = { kcal: number; prot: number; carb: number; fat: number };

// ---------- Objectifs du jour ----------
/** Équation de Mifflin-St Jeor. Sexe non précisé : moyenne des deux constantes. */
const resting = (b: Body) => 10 * b.weight + 6.25 * b.height - 5 * b.age + (b.sex === 'Homme' ? 5 : b.sex === 'Femme' ? -161 : -78);
const activity = (days: number) => (days === 0 ? 1.2 : days <= 3 ? 1.375 : days <= 5 ? 1.55 : 1.725);
export function autoKcal(b: Body): number {
  const need = resting(b) * activity(b.days);
  // Pas de déficit pour un mineur, un poids déjà bas ou un objectif atteint
  const lose = b.goal === 'Perte de poids' && b.age >= 18 && bmi(b.weight, b.height) >= 18.5 && b.weight > b.target;
  const gain = b.goal === 'Prise de masse' && b.weight < b.target;
  const floor = b.sex === 'Homme' ? 1500 : b.sex === 'Femme' ? 1200 : 1350;
  return Math.round(Math.min(5000, Math.max(floor, need * (lose ? 0.82 : gain ? 1.1 : 1))) / 10) * 10;
}
/** Répartit les calories (calculées ou choisies) en protéines, glucides et lipides */
export function macros(b: Body, kcal: number): Targets {
  const ref = Math.min(b.weight, 27 * (b.height / 100) ** 2);
  const prot = Math.round(Math.min(ref * (b.goal === 'Perte de poids' || b.goal === 'Prise de masse' ? 1.8 : 1.4), (kcal * 0.35) / 4));
  const fat = Math.round((kcal * 0.3) / 9);
  return { kcal, prot, fat, carb: Math.max(0, Math.round((kcal - prot * 4 - fat * 9) / 4)) };
}
/** Contrôle le poids visé. Rend un message, ou null si tout va bien. */
export function targetError(goal: Goal, weight: number, target: number, height: number): string | null {
  if (!Number.isFinite(target) || target < 35 || target > 250) return 'Entre une valeur de 35 à 250.';
  if (goal === 'Perte de poids' && target >= weight) return 'Pour perdre du poids, vise moins que ton poids actuel.';
  if (goal === 'Prise de masse' && target <= weight) return 'Pour prendre de la masse, vise plus que ton poids actuel.';
  if (target < weight && bmi(target, height) < 18.5) return `Ce poids est trop bas pour ta taille. Vise au moins ${Math.ceil(18.5 * (height / 100) ** 2)} kg.`;
  return null;
}

// ---------- Séances ----------
export type Athlete = { goal: Goal; level: Level; gear: Gear[] };
export type Kind = 'complet' | 'haut' | 'bas' | 'cardio' | 'souplesse';
export const KINDS: Kind[] = ['complet', 'haut', 'bas', 'cardio', 'souplesse'];
const TITLE: Record<Kind, string> = { complet: 'Corps entier', haut: 'Haut du corps', bas: 'Bas du corps', cardio: 'Cardio', souplesse: 'Mobilité et gainage' };
/** Groupes musculaires (ou exercice précis) à remplir dans l'ordre, cinq exercices au plus */
const ORDER: Record<Kind, string[]> = {
  complet: ['Jambes', 'Pectoraux', 'Dos', 'Abdominaux', 'Épaules', 'Abdominaux', 'Souplesse'],
  haut: ['Pectoraux', 'Dos', 'Épaules', 'Bras', 'Abdominaux', 'Abdominaux', 'Souplesse'],
  bas: ['Jambes', 'Jambes', 'souleve', 'Abdominaux', 'Abdominaux', 'Souplesse'],
  cardio: ['Cardio', 'Cardio', 'Abdominaux'],
  souplesse: ['Souplesse', 'Abdominaux', 'Abdominaux'],
};
const SPLIT: Record<Goal, Kind[]> = {
  'Perte de poids': ['complet', 'cardio', 'haut', 'cardio', 'bas', 'cardio', 'souplesse'],
  'Prise de masse': ['haut', 'bas', 'haut', 'bas', 'complet', 'cardio', 'souplesse'],
  Maintien: ['complet', 'cardio', 'haut', 'bas', 'souplesse', 'cardio', 'complet'],
  'Condition physique': ['cardio', 'complet', 'souplesse', 'cardio', 'complet', 'cardio', 'souplesse'],
};
const RANK: Record<string, number> = { 'Tous niveaux': 0, Débutant: 0, Intermédiaire: 1, Avancé: 2 };
const LEVELS: Record<Level, number> = { débutant: 0, intermédiaire: 1, avancé: 2 };
export const canDo = (e: Exercise, a: Athlete) => RANK[e.level] <= LEVELS[a.level] && e.needs.every((n) => a.gear.includes(n));

function toLine(e: Exercise, a: Athlete): WorkoutLine {
  const l = LEVELS[a.level], base = { id: e.id, name: e.name, weighted: e.needs.some((n) => n === 'Barre' || n === 'Haltères') };
  if (e.id === 'course') return { ...base, sets: 1, reps: 1, seconds: [1200, 1800, 2400][l] };
  if (e.id === 'corde') return { ...base, sets: [5, 8, 10][l], reps: 1, seconds: 40 };
  if (e.type === 'Gainage') return { ...base, sets: 3, reps: 1, seconds: [30, 45, 60][l] };
  if (e.type === 'Étirement') return { ...base, sets: 4, reps: 1, seconds: 30 };
  return { ...base, sets: (a.goal === 'Prise de masse' ? 4 : 3) + (l === 2 ? 1 : 0), reps: a.goal === 'Prise de masse' ? 8 : a.goal === 'Maintien' ? 10 : 12 };
}
const minutes = (lines: WorkoutLine[]) => Math.max(10, Math.round((300 + lines.reduce((t, l) => t + (l.seconds ? l.sets * l.seconds + (l.sets - 1) * 30 : l.sets * 130), 0)) / 300) * 5);
/** `must` : exercice à placer en tête, choisi par l'utilisateur */
export function buildWorkout(kind: Kind, a: Athlete, must?: Exercise): Workout {
  const picked: Exercise[] = must ? [must] : [];
  const pool = EXERCISES.filter((e) => canDo(e, a)).sort((x, y) => RANK[y.level] - RANK[x.level] || y.needs.length - x.needs.length);
  for (const g of ORDER[kind]) { const e = pool.find((x) => (x.group === g || x.id === g) && !(kind === 'haut' && x.id === 'souleve') && !picked.includes(x)); if (e && picked.length < 5) picked.push(e); }
  const lines = picked.map((e) => toLine(e, a));
  return { id: kind, name: TITLE[kind], minutes: minutes(lines), lines };
}
export const kindFor = (e: Exercise): Kind => (e.group === 'Jambes' ? 'bas' : e.group === 'Cardio' ? 'cardio' : e.group === 'Souplesse' ? 'souplesse' : 'haut');
/** Type de séance du k-ième jour d'entraînement de la semaine */
export const kindOfDay = (goal: Goal, k: number, total: number): Kind => (goal === 'Prise de masse' && total <= 2 ? 'complet' : SPLIT[goal][k % 7]);

// ---------- Repas ----------
const SHARE = [0.25, 0.35, 0.1, 0.3];
export type MealContext = { targets: Targets; budget: number; liked: string[]; ok: Filter };
type Candidate = { items: Item[]; t: Totals; key: string; liked: number };
const step = (g: number, max: number) => Math.min(max, Math.round(g / 10) * 10);
const f = (ref: string, qty: number): Item => ({ kind: 'food', ref, qty });

function candidates(m: MealIndex, c: MealContext): Candidate[] {
  const goal = c.targets.kcal * SHARE[m], out: Candidate[] = [];
  const has = (id: string) => c.ok.food(id);
  const push = (key: string, items: Item[]) => {
    if (!items.length) return;
    const t = itemsTotals(items), ids = items.flatMap((i) => (i.kind === 'food' ? [i.ref] : recipe(i.ref).ingredients.map((x) => x.food)));
    out.push({ items, t, key, liked: ids.filter((x) => c.liked.includes(x)).length / ids.length });
  };
  const starches = (m === 0 || m === 2 ? ['pain', 'avoine'] : m === 1 ? ['riz', 'pdt', 'pain'] : ['pain', 'riz', 'pdt']).filter(has).sort((a, b) => Number(c.liked.includes(b)) - Number(c.liked.includes(a)));
  const MAX: Record<string, number> = { pain: 160, riz: 400, pdt: 450, avoine: 100 };
  // Sans pain ni avoine, le riz ou les pommes de terre prennent le relais, puis fruits et fruits à coque
  const extra: [string, number][] = [...starches.map((x): [string, number] => [x, MAX[x]]), ...['riz', 'pdt'].filter((x) => has(x) && !starches.includes(x)).map((x): [string, number] => [x, MAX[x]]), ...(m === 1 || m === 3 ? [] : [['banane', 200], ['amandes', 40]] as [string, number][]), ['avocat', 150], ['lentilles', 300], ['banane', 200]];
  /** Complète jusqu'aux calories visées, avec trois aliments au plus */
  const fill = (items: Item[]) => {
    const list = [...items];
    let added = 0;
    for (const [id, max] of extra) {
      const gap = goal - itemsTotals(list).kcal;
      if (gap < 60 || added === 3) break;
      if (!has(id) || list.some((x) => x.ref === id)) continue;
      const g = step((gap / food(id).kcal) * 100, max);
      if (g) { list.push(f(id, g)); added++; }
    }
    return list;
  };
  for (const r of c.ok.recipes.filter((x) => x.meals.includes(m))) {
    const one = itemsTotals([{ kind: 'recipe', ref: r.id, qty: 1 }]).kcal;
    const q = Math.max(1, Math.min(2, Math.round((goal * (m === 2 ? 1 : 0.7) / one) * 2) / 2));
    push(r.id, m === 2 ? [{ kind: 'recipe', ref: r.id, qty: q }] : fill([{ kind: 'recipe', ref: r.id, qty: q }]));
  }
  const like = (ids: string[]) => ids.filter(has).sort((a, b) => Number(c.liked.includes(b)) - Number(c.liked.includes(a)));
  const fruits = like(['banane', 'fraises']), greens = like(['carottes', 'tomates', 'brocoli', 'haricots', 'courgette', 'poivrons']);
  if (m === 0 || m === 2) {
    for (const x of fruits) {
      const n = food(x), g = Math.max(80, step((goal * (m === 2 ? 1 : 0.25) / n.kcal) * 100, 200));
      push(x, m === 2 ? [f(x, g)] : fill([f(x, g)]));
      if (has('yaourt')) push(`yaourt-${x}`, m === 2 ? [f('yaourt', 125), f(x, 100)] : fill([f('yaourt', 125), f(x, 100)]));
    }
    if (m === 0 && has('oeufs')) push('oeufs', fill([f('oeufs', 100), ...fruits.slice(0, 1).map((x) => f(x, 100))]));
    if (m === 2 && has('amandes')) push('amandes', [f('amandes', Math.max(10, step((goal / 579) * 100, 40)))]);
    if (m === 2 && greens.length) push('crudites', fill([f(greens[0], 100)]));
    push('simple', fill([]));
  } else {
    // Assiettes simples : elles laissent un choix si le budget ou les exclusions écartent les recettes
    const plates = ['poulet', 'saumon', 'merlan', 'oeufs', 'lentilles', 'rouges'].filter(has);
    plates.forEach((p, k) => {
      const g = Math.max(100, step((goal * 0.32 / food(p).kcal) * 100, p === 'lentilles' || p === 'rouges' ? 300 : 200));
      push(`${p}-${m}`, fill([f(p, g), ...(greens.length ? [f(greens[k % greens.length], 120)] : []), ...(has('huile') ? [f('huile', 5)] : [])]));
    });
    if (!plates.length) push('legumes', fill([...greens.slice(0, 2).map((x) => f(x, 150)), ...(has('huile') ? [f('huile', 10)] : [])]));
  }
  // Garde les meilleurs, et toujours les trois moins chers
  const near = [...out].sort((a, b) => Math.abs(a.t.kcal - goal) / goal - a.liked - Math.abs(b.t.kcal - goal) / goal + b.liked).slice(0, 8);
  const cheap = [...out].sort((a, b) => a.t.price - b.t.price).slice(0, 3);
  return [...new Set([...near, ...cheap])];
}
export const mealKey = (items: Item[]) => items[0]?.ref ?? '';
/**
 * Choisit les repas des jours demandés. `fixed` : repas déjà notés ou choisis par l'utilisateur, gardés tels quels.
 * Toutes les combinaisons d'une journée sont comparées : calories, macros, budget, goûts, puis variété.
 */
export function planDays(days: { fixed: (Item[] | null)[] }[], before: Item[][], c: MealContext): Item[][][] {
  const pool = ([0, 1, 2, 3] as MealIndex[]).map((m) => candidates(m, c)), used = new Map<string, number>();
  const note = (items: Item[]) => { const k = mealKey(items); if (k) used.set(k, (used.get(k) ?? 0) + 1); };
  before.forEach(note);
  const { kcal, prot, carb, fat } = c.targets, empty: Candidate = { items: [], t: itemsTotals([]), key: '', liked: 0 };
  return days.map(({ fixed }) => {
    const opts = fixed.map((x, m) => (x ? [{ items: x, t: itemsTotals(x), key: '', liked: 0 }] : pool[m].length ? pool[m] : [empty]));
    const soft = opts.map((l) => l.map((x) => (x.key ? (used.get(mealKey(x.items)) ?? 0) * 0.12 - x.liked * 0.3 : 0)));
    let best = Infinity, pick = [0, 0, 0, 0];
    for (let a = 0; a < opts[0].length; a++) for (let b = 0; b < opts[1].length; b++) for (let d = 0; d < opts[2].length; d++) for (let e = 0; e < opts[3].length; e++) {
      const w = opts[0][a].t, x = opts[1][b].t, y = opts[2][d].t, z = opts[3][e].t, cost = w.price + x.price + y.price + z.price;
      const same = opts[1][b].key && mealKey(opts[1][b].items) === mealKey(opts[3][e].items) ? 0.6 : 0;
      const score = (Math.abs(w.kcal + x.kcal + y.kcal + z.kcal - kcal) / kcal) * 4 + (Math.max(0, prot - w.prot - x.prot - y.prot - z.prot) / prot) * 1.5
        + (Math.abs(w.carb + x.carb + y.carb + z.carb - carb) / Math.max(carb, 1)) * 0.4 + (Math.abs(w.fat + x.fat + y.fat + z.fat - fat) / fat) * 0.4
        + (cost > c.budget ? 2 + ((cost - c.budget) / c.budget) * 10 : 0) + soft[0][a] + soft[1][b] + soft[2][d] + soft[3][e] + same;
      if (score < best) { best = score; pick = [a, b, d, e]; }
    }
    const meals = pick.map((i, m) => opts[m][i].items);
    meals.forEach(note);
    return meals;
  });
}
