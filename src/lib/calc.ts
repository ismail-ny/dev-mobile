import { food, type Food } from '../data/foods';
import { recipe, type Recipe } from '../data/recipes';

/** Totaux nutritionnels. `price` est null dès qu'un prix manque (RG06). Aucune valeur n'est arrondie en interne (RG04). */
export type Totals = { kcal: number; prot: number; carb: number; fat: number; price: number; partial: boolean };
export const ZERO: Totals = { kcal: 0, prot: 0, carb: 0, fat: 0, price: 0, partial: false };

/** Valeur consommée = quantité en g × valeur pour 100 g ÷ 100 */
export function foodTotals(x: Food, grams: number): Totals {
  const k = grams / 100;
  return { kcal: x.kcal * k, prot: x.prot * k, carb: x.carb * k, fat: x.fat * k, price: (x.price ?? 0) * k, partial: x.price === null && grams > 0 };
}
/** Convertit la quantité saisie (g, ou ml pour un liquide) en grammes */
export const toGrams = (x: Food, qty: number) => (x.ml ? qty * x.ml : qty);
export const unit = (x: Food) => (x.ml ? 'ml' : 'g');

export const sum = (list: Totals[]): Totals =>
  list.reduce((a, b) => ({ kcal: a.kcal + b.kcal, prot: a.prot + b.prot, carb: a.carb + b.carb, fat: a.fat + b.fat, price: a.price + b.price, partial: a.partial || b.partial }), ZERO);

export const recipeTotals = (r: Recipe): Totals => sum(r.ingredients.map((i) => foodTotals(food(i.food), i.g)));

/** Élément d'un repas : recette (en portions) ou aliment (en g ou ml) */
export type Item = { kind: 'recipe' | 'food'; ref: string; qty: number };
export type Custom = { id: string; name: string; items: Item[] };
export const itemTotals = (it: Item): Totals => {
  if (it.kind === 'food') { const x = food(it.ref); return foodTotals(x, toGrams(x, it.qty)); }
  const t = recipeTotals(recipe(it.ref));
  return { kcal: t.kcal * it.qty, prot: t.prot * it.qty, carb: t.carb * it.qty, fat: t.fat * it.qty, price: t.price * it.qty, partial: t.partial };
};
export const itemsTotals = (items: Item[]) => sum(items.map(itemTotals));

/** Liste de courses : cumule les ingrédients des repas prévus, en grammes */
export function shopping(items: Item[]): { food: Food; g: number; price: number | null }[] {
  const q = new Map<string, number>();
  const add = (id: string, g: number) => q.set(id, (q.get(id) ?? 0) + g);
  for (const it of items) {
    if (it.kind === 'food') add(it.ref, toGrams(food(it.ref), it.qty));
    else recipe(it.ref).ingredients.forEach((i) => add(i.food, i.g * it.qty));
  }
  return [...q].map(([id, g]) => { const x = food(id); return { food: x, g, price: x.price === null ? null : (x.price * g) / 100 }; });
}

export const bmi = (kg: number, cm: number) => kg / (cm / 100) ** 2;

export const NB = '\u00a0';
export function fr(x: number, d = 0): string {
  const [a, b] = Math.abs(x).toFixed(d).split('.');
  const s = a.replace(/\B(?=(\d{3})+(?!\d))/g, NB);
  const zero = Number(Math.abs(x).toFixed(d)) === 0;
  return (x < 0 && !zero ? '−' : '') + s + (b ? ',' + b : '');
}
/** Décimales utiles seulement : 62,5 mais 60 */
export function frAuto(x: number, d = 2): string {
  const s = fr(x, d);
  return s.includes(',') ? s.replace(/0+$/, '').replace(/,$/, '') : s;
}
export const signed = (x: number, d = 1) => (Number(x.toFixed(d)) === 0 ? 'stable' : (x > 0 ? '+' : '−') + frAuto(Math.abs(x), d));
export const dh = (x: number, d = 0) => fr(x, d) + NB + 'DH';
export const price = (t: Totals, d = 1) => (t.partial ? (t.price > 0 ? `${dh(t.price, d)} (partiel)` : 'Prix indisponible') : `≈${NB}${dh(t.price, d)}`);
export const hm = (h: number) => { const m = Math.round(h * 60); return `${Math.floor(m / 60)}${NB}h${NB}${String(m % 60).padStart(2, '0')}`; };
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
export const round1 = (x: number) => Math.round(x * 10) / 10;

export function amount(x: Food, g: number): string {
  if (x.ml) { const ml = g / x.ml; return ml >= 1000 ? `${frAuto(ml / 1000, 2)} L` : `${fr(ml)} ml`; }
  return g >= 1000 ? `${frAuto(g / 1000, 2)} kg` : `${fr(g)} g`;
}
export const searchFold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/’/g, "'");
export const matches = (name: string, q: string) => searchFold(name).includes(searchFold(q.trim()));
