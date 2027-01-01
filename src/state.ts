import { CHALLENGES, PEOPLE, POSTS } from './data/community';
import type { Gear, Workout } from './data/exercises';
import { food } from './data/foods';
import { recipe, type MealIndex } from './data/recipes';
import { itemsTotals, shopping, type Item } from './lib/calc';
import { addDays, dow, lastDays, today, weekOf } from './lib/dates';
import { allowed } from './lib/exclusions';
import { autoKcal, buildWorkout, kindOfDay, macros, planDays, type Athlete, type Body, type Goal, type Level, type Sex } from './lib/plan';

export type Entry = Item & { id: string; date: string; meal: MealIndex; label?: string };
export type PlannedWorkout = { workout: Workout; time: string; done: boolean };
export type SetRow = { reps: string; kg: string; done: boolean };
export type SessionRecord = { id: string; date: string; workout: string; seconds: number; lines: { id: string; name: string; sets: SetRow[] }[] };
export type SavedMeal = { id: string; name: string; items: Item[] };
export type Notif = 'seance' | 'eau' | 'repas' | 'bilan' | 'social';
export type Point = { date: string; v: number; note?: string };
export type MeasureId = 'taille' | 'poitrine' | 'bras' | 'hanches' | 'cuisse';
export type Measure = { id: MeasureId; name: string; target?: number; points: Point[] };
export type Habit = { id: string; icon: 'drop' | 'dumb' | 'fork' | 'moon' | 'sun' | 'heart'; name: string; sub: string; since: string; done: string[] };

const MEASURES: Measure[] = [{ id: 'taille', name: 'Tour de taille', points: [] }, { id: 'poitrine', name: 'Poitrine', points: [] }, { id: 'bras', name: 'Bras', points: [] }, { id: 'hanches', name: 'Hanches', points: [] }, { id: 'cuisse', name: 'Cuisse', points: [] }];

/** Compte neuf : aucune donnée personnelle, tout vient de l'utilisateur */
export const initial = (name = '') => ({
  /** Vrai quand le questionnaire d'inscription est terminé */
  onboarded: false,
  user: { name, age: 0, sex: null as Sex, height: 0, level: 'débutant' as Level, goal: 'Maintien' as Goal, target: 0 },
  settings: {
    kcal: 2000, prot: 100, carb: 250, fat: 67, glasses: 8, budget: 60, sleep: 8,
    /** Calories réglées à la main : elles ne sont plus recalculées */
    kcalManual: false,
    days: [] as number[], time: '18:30', gear: [] as Gear[], visibility: 'Privé' as 'Privé' | 'Amis',
    notif: { seance: true, eau: true, repas: false, bilan: true, social: false } as Record<Notif, boolean>,
  },
  liked: [] as string[],
  excluded: [] as string[],
  excludedMore: [] as string[],
  log: [] as Entry[],
  plan: {} as Record<string, Item[][]>,
  /** Repas (« date/repas ») et jours choisis à la main : gardés lors d'un nouveau calcul */
  planManual: [] as string[],
  training: {} as Record<string, PlannedWorkout | null>,
  trainingManual: [] as string[],
  sessions: [] as SessionRecord[],
  weights: [] as Point[],
  measures: MEASURES,
  sleep: {} as Record<string, number>,
  sleepQuality: {} as Record<string, number>,
  water: {} as Record<string, number>,
  habits: [] as Habit[],
  mood: {} as Record<string, string>,
  favFoods: [] as string[],
  favRecipes: [] as string[],
  favExercises: [] as string[],
  pantry: {} as Record<string, string[]>,
  saved: [] as SavedMeal[],
  /** Lundi de la semaine de la liste de courses */
  shopWeek: '',
  checked: [] as string[],
  removed: [] as string[],
  extras: [] as { id: string; name: string; checked: boolean }[],
  posts: POSTS,
  tileLikes: [] as string[],
  people: PEOPLE,
  challenges: CHALLENGES,
  // Brouillons (repas en cours de saisie)
  adding: { date: '', meal: 3 as MealIndex, items: [] as Item[] },
  compose: { base: 'poulet', meal: 3 as MealIndex, qty: {} as Record<string, number> },
});
export type State = ReturnType<typeof initial>;

let n = 0;
export const uid = () => `${Date.now().toString(36)}${(n++).toString(36)}`;
export const toggle = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

// ---------- Lectures ----------
const NONE: Item[][] = [[], [], [], []];
export const plan = (s: State, date: string): Item[][] => s.plan[date] ?? NONE;
export const entries = (s: State, date: string, meal?: number) => s.log.filter((e) => e.date === date && (meal === undefined || e.meal === meal));
export const eaten = (s: State, date: string = today()) => itemsTotals(entries(s, date));
/** Repas du jour : ce qui est noté, sinon ce qui est prévu (jamais pour un jour passé) */
export const mealItems = (s: State, date: string, m: number): Item[] => { const e = entries(s, date, m); return e.length || date < today() ? e : plan(s, date)[m]; };
export const dayItems = (s: State, date: string): Item[] => [0, 1, 2, 3].flatMap((m) => mealItems(s, date, m));
export const itemName = (it: Item & { label?: string }) => it.label ?? (it.kind === 'food' ? food(it.ref).name : recipe(it.ref).entry);
export const itemPlanName = (it: Item) => (it.kind === 'food' ? { riz: 'Riz', pain: 'Pain', oeufs: 'Œufs', poulet: 'Poulet' }[it.ref] ?? food(it.ref).name : recipe(it.ref).plan);
export const planTitle = (items: Item[]) => items.map((it, i) => { const t = itemPlanName(it); return i ? t.charAt(0).toLowerCase() + t.slice(1) : t; }).join(', ');
export const upcoming = (d = today()) => weekOf(d).filter((x) => x >= d);
export const filterOf = (s: State) => allowed(s);
/** Courses : repas encore prévus cette semaine, sauf ceux déjà notés */
export const weekShopping = (s: State) => shopping(upcoming().flatMap((d) => plan(s, d).flatMap((items, m) => (entries(s, d, m).length ? [] : items)))).filter((x) => !s.removed.includes(x.food.id));
export const mealDone = (s: State, date: string, meal: number) => entries(s, date, meal).length > 0;
export const tasks = (s: State) => {
  let done = 0, total = 0;
  weekOf(today()).forEach((d) => {
    plan(s, d).forEach((items, m) => { const ok = mealDone(s, d, m); if (items.length || ok) { total++; if (ok) done++; } });
    const t = s.training[d]; if (t) { total++; if (t.done) done++; }
  });
  return { done, total };
};
export const mealsLogged = (s: State, d: string) => new Set(entries(s, d).map((e) => e.meal)).size;
export const dayComplete = (s: State, d: string) => mealsLogged(s, d) === 4 && (s.training[d]?.done ?? true);
export const habitDone = (s: State, h: Habit, d: string = today()) =>
  h.id === 'eau' ? (s.water[d] ?? 0) >= s.settings.glasses : h.id === 'repas' ? mealsLogged(s, d) >= 3 : h.done.includes(d) || (h.id === 'bouger' && sessionsOn(s, d) > 0);
/** Jours de suite jusqu'à aujourd'hui ; la journée en cours ne casse pas la série */
export const streak = (ok: (d: string) => boolean) => { let d = today(), k = 0; if (!ok(d)) d = addDays(d, -1); while (k < 3650 && ok(d)) { k++; d = addDays(d, -1); } return k; };
export const habitStreak = (s: State, h: Habit) => streak((d) => habitDone(s, h, d));
export const logStreak = (s: State) => streak((d) => mealsLogged(s, d) > 0);
/** Niveau d'un jour : 0 = moins de la moitié, 1 = la moitié ou plus, 2 = toutes les habitudes. null = rien à suivre */
export const habitLevel = (s: State, d: string): 0 | 1 | 2 | null => {
  const l = s.habits.filter((h) => h.since <= d);
  if (!l.length || d > today()) return null;
  const k = l.filter((h) => habitDone(s, h, d)).length;
  return k === l.length ? 2 : k * 2 >= l.length ? 1 : 0;
};
export const firstName = (s: State) => s.user.name.trim().split(/\s+/)[0] || 'toi';
export const weight = (s: State) => s.weights[s.weights.length - 1]?.v ?? 0;
export const lastV = (p: Point[]): number | null => p[p.length - 1]?.v ?? null;
/** Évolution depuis environ n jours : dernière mesure assez ancienne, sinon la première. null s'il n'y a qu'une mesure */
export function change(p: Point[], days: number): { d: number; from: string } | null {
  if (p.length < 2) return null;
  const limit = addDays(today(), -days), old = p.slice(0, -1).filter((x) => x.date <= limit), ref = old[old.length - 1] ?? p[0];
  return { d: p[p.length - 1].v - ref.v, from: ref.date };
}
export const sessionsOn = (s: State, d: string) => Math.max(s.training[d]?.done ? 1 : 0, s.sessions.filter((x) => x.date === d).length);
const sessionDates = (s: State) => [...new Set([...Object.keys(s.training).filter((d) => s.training[d]?.done), ...s.sessions.map((x) => x.date)])];
export const sessionsDone = (s: State) => sessionDates(s).reduce((a, d) => a + sessionsOn(s, d), 0);
/** Séances terminées par semaine, sur les n dernières semaines */
export const sessionsByWeek = (s: State, k: number) => Array.from({ length: k }, (_, i) => weekOf(addDays(today(), (i - k + 1) * 7))).map((w) => ({ from: w[0], n: w.reduce((a, d) => a + sessionsOn(s, d), 0) }));
/** Dernière fois que l'exercice a été fait, séries validées seulement */
export const lastSets = (s: State, id: string): SetRow[] | null => { for (let i = s.sessions.length - 1; i >= 0; i--) { const l = s.sessions[i].lines.find((x) => x.id === id && x.sets.length); if (l) return l.sets; } return null; };
const kg = (x: string) => Number(x.replace(',', '.')) || 0;
export const bestLoad = (s: State) => s.sessions.flatMap((x) => x.lines.flatMap((l) => l.sets.map((y) => ({ name: l.name, kg: kg(y.kg) })))).reduce<{ name: string; kg: number } | null>((a, b) => (b.kg > (a?.kg ?? 0) ? b : a), null);
export type Badge = { icon: 'dumb' | 'drop' | 'fork' | 'flag'; name: string };
const waterWeek = (s: State) => Object.keys(s.water).some((d) => lastDays(d, 7).every((x) => (s.water[x] ?? 0) >= s.settings.glasses));
export const badges = (s: State): Badge[] => [
  ...(sessionsDone(s) >= 10 ? [{ icon: 'dumb', name: '10 séances' } as const] : []),
  ...(waterWeek(s) ? [{ icon: 'drop', name: '7 jours bien hydraté' } as const] : []),
  ...([...new Set(s.log.map((e) => e.date))].some((d) => lastDays(d, 7).every((x) => mealsLogged(s, x) === 4)) ? [{ icon: 'fork', name: 'Journal complet' } as const] : []),
  ...s.challenges.filter((c) => c.value >= c.max).map((c) => ({ icon: 'flag', name: c.badge }) as const),
];
/** Fourchettes conseillées autour des objectifs de l'utilisateur */
export const ranges = (s: State) => { const r = (v: number): [number, number] => [Math.round(v * 0.9), Math.round(v * 1.1)]; const t = s.settings; return { prot: r(t.prot), carb: r(t.carb), fat: r(t.fat) }; };
export const athlete = (s: State): Athlete => ({ goal: s.user.goal, level: s.user.level, gear: s.settings.gear });
export const body = (s: State): Body => ({ age: s.user.age, sex: s.user.sex, height: s.user.height, weight: weight(s), target: s.user.target, goal: s.user.goal, days: s.settings.days.length });

// ---------- Écritures ----------
export const logItems = (s: State, date: string, meal: MealIndex, items: (Item & { label?: string })[]): Partial<State> => ({
  log: [...s.log, ...items.filter((i) => i.qty > 0).map((i) => ({ ...i, id: uid(), date, meal }) as Entry)],
});
export const toggleMeal = (s: State, date: string, meal: MealIndex): Partial<State> =>
  mealDone(s, date, meal) ? { log: s.log.filter((e) => !(e.date === date && e.meal === meal)) } : logItems(s, date, meal, plan(s, date)[meal]);
export const setPlan = (s: State, date: string, meal: MealIndex, items: Item[]): Partial<State> => ({
  plan: { ...s.plan, [date]: plan(s, date).map((m, j) => (j === meal ? items : m)) }, planManual: [...new Set([...s.planManual, `${date}/${meal}`])], removed: [],
});
export const setTraining = (s: State, date: string, t: PlannedWorkout | null): Partial<State> => ({ training: { ...s.training, [date]: t }, trainingManual: [...new Set([...s.trainingManual, date])] });
export const setWater = (s: State, v: number): Partial<State> => ({ water: { ...s.water, [today()]: Math.max(0, Math.min(16, v)) } });
export const addPoint = (p: Point[], x: Point): Point[] => [...p.filter((y) => y.date !== x.date), x].sort((a, b) => a.date.localeCompare(b.date));
export const toggleHabit = (s: State, id: string): Partial<State> => ({ habits: s.habits.map((h) => (h.id === id ? { ...h, done: toggle(h.done, today()) } : h)) });

// ---------- Adaptation à l'utilisateur ----------
/** Tout ce qui change les propositions. Le journal et l'historique n'en font pas partie. */
const inputs = (s: State) => { const t = s.settings; return JSON.stringify([s.onboarded, body(s), s.user.level, t.days, t.time, t.gear, t.budget, t.kcalManual, t.kcalManual ? t.kcal : 0, s.liked, s.excluded, s.excludedMore]); };

export function targets(s: State) { const b = body(s); return macros(b, s.settings.kcalManual ? s.settings.kcal : autoKcal(b)); }

/**
 * Prépare la semaine à partir d'aujourd'hui. `redo` : refait les propositions existantes ; sinon complète seulement les jours vides.
 * Ne touche jamais aux jours passés, aux repas notés, aux séances faites, ni aux choix faits à la main
 * (sauf un repas choisi à la main qui contient un aliment désormais exclu).
 */
export function adapt(s: State, redo: boolean): State {
  if (!s.onboarded) return s;
  const now = today(), days = upcoming(now), ok = allowed(s), week = weekOf(now);
  const settings = { ...s.settings, ...targets(s) };
  const training = { ...s.training }, sorted = [...settings.days].sort((a, b) => a - b), who = athlete(s);
  for (const d of days) {
    const cur = training[d];
    if (cur?.done || s.trainingManual.includes(d) || (!redo && cur !== undefined)) continue;
    const k = sorted.indexOf(dow(d));
    training[d] = k < 0 ? null : { workout: buildWorkout(kindOfDay(s.user.goal, k, sorted.length), who), time: settings.time, done: false };
  }
  const todo = days.filter((d) => redo || !s.plan[d]);
  const manual = s.planManual.filter((k) => { const [d, m] = k.split('/'); return d < now || plan(s, d)[Number(m)].every(ok.item); });
  const fixed = todo.map((d) => ({ fixed: [0, 1, 2, 3].map((m) => { const e = entries(s, d, m); return e.length ? e.map(({ kind, ref, qty }) => ({ kind, ref, qty })) : manual.includes(`${d}/${m}`) ? plan(s, d)[m] : null; }) }));
  const before = week.filter((d) => !todo.includes(d)).flatMap((d) => plan(s, d));
  const meals = todo.length ? planDays(fixed, before, { targets: settings, budget: settings.budget, liked: s.liked, ok }) : [];
  const next = { ...s.plan };
  // Un repas déjà noté garde le plan d'origine : on ne réécrit pas ce qui a été fait
  todo.forEach((d, i) => { next[d] = meals[i].map((x, m) => (entries(s, d, m).length && s.plan[d] ? s.plan[d][m] : x)); });
  const newWeek = s.shopWeek !== week[0];
  return {
    ...s, settings, training, plan: next, planManual: manual,
    liked: s.liked.filter(ok.food),
    adding: { ...s.adding, date: redo ? s.adding.date : now, items: s.adding.items.filter(ok.item) },
    compose: { ...s.compose, qty: Object.fromEntries(Object.entries(s.compose.qty).filter(([id]) => ok.food(id))) },
    shopWeek: week[0], ...(newWeek ? { checked: [], removed: [], extras: s.extras.filter((x) => !x.checked) } : {}),
  };
}
/** Applique une modification, puis recalcule si une donnée du profil a changé */
export function update(s: State, p: Partial<State>): State {
  const next = { ...s, ...p };
  return next.onboarded && inputs(next) !== inputs(s) ? adapt(next, true) : next;
}
