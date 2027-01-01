import { FOODS, food, type Food } from '../data/foods';
import { RECIPES, type Recipe } from '../data/recipes';
import { searchFold, type Item } from './calc';

/** Familles à exclure (allergies ou choix) et aliments du catalogue concernés */
export const FAMILIES: Record<string, string[]> = {
  oeufs: ['oeufs'],
  poisson: ['saumon', 'merlan'],
  coque: ['noix', 'amandes', 'cajou'],
  gluten: ['pain', 'avoine'],
  lait: ['lait', 'yaourt', 'feta', 'mozzarella'],
  legumineuses: ['lentilles', 'rouges', 'haricots'],
};
/** Mots courants qui désignent plusieurs aliments */
const WORDS: Record<string, string[]> = {
  poisson: FAMILIES.poisson, coque: FAMILIES.coque, 'fruit sec': FAMILIES.coque, gluten: FAMILIES.gluten, ble: FAMILIES.gluten, cereale: [...FAMILIES.gluten, 'riz'],
  lactose: FAMILIES.lait, lait: FAMILIES.lait, laitier: FAMILIES.lait, laitage: FAMILIES.lait, fromage: ['feta', 'mozzarella'], legumineuse: FAMILIES.legumineuses, 'legume sec': FAMILIES.legumineuses,
  viande: ['poulet'], volaille: ['poulet'], agrume: ['citron'], 'fruit rouge': ['fraises', 'myrtilles'],
  fruit: FOODS.filter((x) => x.group === 'Fruits').map((x) => x.id), legume: FOODS.filter((x) => x.group === 'Légumes').map((x) => x.id), feculent: FOODS.filter((x) => x.group === 'Féculents').map((x) => x.id),
};
/** Mots qui ne valent que seuls : « haricots verts » ne retire pas les haricots rouges */
const ALONE: Record<string, string[]> = { noix: FAMILIES.coque, haricot: ['haricots', 'rouges'], olive: ['olives'] };
const PLANT = ['coco', 'soja', 'amande', 'avoine', 'riz', 'noisette'];
/** Autres noms des aliments du catalogue */
const NAMES: Record<string, string[]> = {
  poulet: ['poulet'], oeufs: ['oeuf'], lentilles: ['lentille'], riz: ['riz'], pain: ['pain'], noix: ['noix'], yaourt: ['yaourt', 'yogourt'], lait: ['lait'], courgette: ['courgette', 'aubergine'],
  haricots: ['haricot vert'], rouges: ['haricot rouge'], pdt: ['patate'], avoine: ['avoine'], amandes: ['amande'], cajou: ['noix cajou'], huile: ['huile olive', 'huile'], feta: ['feta'],
};
const STOP = new Set(['de', 'du', 'des', 'd', 'la', 'le', 'les', 'l', 'a', 'au', 'aux', 'et', 'ou', 'en', 'un', 'une', 'tout', 'toute', 'type', 'allergie', 'sans', 'produit', 'fruit de mer']);
const tokens = (t: string) =>
  searchFold(t).replace(/pommes? de terre/g, 'patate').split(/[^a-z0-9]+/).filter((x) => x && !STOP.has(x)).map((x) => (x.length > 3 && x !== 'noix' ? x.replace(/[sx]$/, '') : x));
const inside = (a: string[], b: string[]) => a.length > 0 && a.every((x) => b.includes(x));

const FOOD_NAMES = new Map(FOODS.map((x) => [x.id, [x.name, x.short ?? '', ...(NAMES[x.id] ?? [])].map(tokens).filter((t) => t.length)]));
const RECIPE_WORDS = new Map(RECIPES.map((r) => [r.id, tokens([r.name, r.title, ...r.ingredients.map((i) => `${i.label ?? ''} ${food(i.food).name}`), ...r.steps.map((s) => s.text)].join(' '))]));

/** Aliments du catalogue désignés par un texte libre. Dans le doute, l'aliment est exclu. */
export function foodsMatching(text: string): string[] {
  const t = tokens(text);
  if (!t.length || /fruits? de mer/.test(searchFold(text))) return [];
  if (t.length === 1 && ALONE[t[0]]) return ALONE[t[0]];
  const out = new Set<string>(), plant = t.includes('lait') && t.some((x) => PLANT.includes(x));
  FOODS.forEach((x) => { if (FOOD_NAMES.get(x.id)?.some((n) => inside(t, n) || inside(n, t)) && !(plant && x.id === 'lait')) out.add(x.id); });
  Object.entries(WORDS).forEach(([w, ids]) => { if (inside(tokens(w), t) && !(plant && w === 'lait')) ids.forEach((id) => out.add(id)); });
  return [...out];
}

type Choice = { excluded: string[]; excludedMore: string[] };
export type Filter = { food: (id: string) => boolean; recipe: (r: Recipe) => boolean; item: (i: Item) => boolean; foods: Food[]; recipes: Recipe[] };
let last: { key: string; f: Filter } | null = null;
/** Ce que l'utilisateur peut manger. Une recette est refusée dès qu'un seul ingrédient est exclu. */
export function allowed({ excluded, excludedMore }: Choice): Filter {
  const key = JSON.stringify([excluded, excludedMore]);
  if (last?.key === key) return last.f;
  const no = new Set([...excluded.flatMap((x) => FAMILIES[x] ?? [x]), ...excludedMore.flatMap(foodsMatching)]);
  const more = excludedMore.map(tokens);
  const okFood = (id: string) => !no.has(id);
  // Le texte des étapes compte aussi : basilic, romarin, épices…
  const okRecipe = (r: Recipe) => r.ingredients.every((i) => okFood(i.food)) && !r.contains.some((c) => excluded.includes(c)) && !more.some((t) => inside(t, RECIPE_WORDS.get(r.id) ?? []));
  const recipes = RECIPES.filter(okRecipe), ids = new Set(recipes.map((r) => r.id));
  const f: Filter = { food: okFood, recipe: (r) => ids.has(r.id), item: (i) => (i.kind === 'food' ? okFood(i.ref) : ids.has(i.ref)), foods: FOODS.filter((x) => okFood(x.id)), recipes };
  last = { key, f };
  return f;
}
