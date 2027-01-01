import { CHALLENGES, PEOPLE, type Comment, type Post } from '../data/community';
import { EXERCISES } from '../data/exercises';
import { initial, type State } from '../state';

/** Correspondance entre l'état de l'application et les lignes des tables. Aucun accès à la base ici. */
export type Cell = string | number | null;
export type Row = Record<string, Cell>;
export type Rows = Record<string, Row[]>;
type Raw = Record<string, unknown>;
type Spec = {
  table: string;
  /** Clé de la ligne, sans user_id */
  key: string[];
  cols: string[];
  /** Parties de l'état lues : si aucune n'a changé, la table est ignorée */
  deps: (keyof State)[];
  /** `pos` ne sert qu'à l'ordre : les numéros déjà enregistrés sont gardés tant que l'ordre est bon */
  ordered?: boolean;
  rows: (s: State) => Raw[];
};

const uniq = <T,>(l: T[]) => [...new Set(l)];
const tagged = (kind: string, l: string[]) => uniq(l).map((value) => ({ kind, value }));
const at = (l: Raw[]) => l.map((x, pos) => ({ ...x, pos }));
const json = (x: unknown) => (x === undefined || x === null ? null : JSON.stringify(x));

/** Parents avant enfants : l'écriture suit cet ordre, l'effacement l'ordre inverse */
export const SPECS: Spec[] = [
  { table: 'profiles', key: [], cols: ['onboarded', 'name', 'age', 'sex', 'height', 'level', 'goal', 'target'], deps: ['user', 'onboarded'], rows: (s) => [{ ...s.user, onboarded: s.onboarded }] },
  {
    table: 'settings', key: [], deps: ['settings', 'shopWeek'],
    cols: ['kcal', 'prot', 'carb', 'fat', 'glasses', 'budget', 'sleep', 'kcal_manual', 'days', 'time', 'gear', 'visibility', 'notif_seance', 'notif_eau', 'notif_repas', 'notif_bilan', 'notif_social', 'shop_week'],
    rows: ({ settings: t, shopWeek }) => [{
      ...t, kcal_manual: t.kcalManual, days: json(t.days), gear: json(t.gear), shop_week: shopWeek,
      notif_seance: t.notif.seance, notif_eau: t.notif.eau, notif_repas: t.notif.repas, notif_bilan: t.notif.bilan, notif_social: t.notif.social,
    }],
  },
  { table: 'food_preferences', key: ['kind', 'value'], cols: ['pos'], ordered: true, deps: ['liked', 'excluded', 'excludedMore'], rows: (s) => at([...tagged('liked', s.liked), ...tagged('excluded', s.excluded), ...tagged('more', s.excludedMore)]) },
  { table: 'meal_entries', key: ['id'], cols: ['date', 'meal', 'kind', 'ref', 'qty', 'label', 'pos'], ordered: true, deps: ['log'], rows: (s) => at(s.log) },
  { table: 'meal_plans', key: ['date', 'meal'], cols: ['manual'], deps: ['plan', 'planManual'], rows: (s) => Object.entries(s.plan).flatMap(([date, l]) => l.map((_, meal) => ({ date, meal, manual: s.planManual.includes(`${date}/${meal}`) }))) },
  { table: 'meal_plan_items', key: ['date', 'meal', 'pos'], cols: ['kind', 'ref', 'qty'], deps: ['plan'], rows: (s) => Object.entries(s.plan).flatMap(([date, l]) => l.flatMap((items, meal) => items.map((x, pos) => ({ ...x, date, meal, pos })))) },
  { table: 'saved_meals', key: ['id'], cols: ['name', 'pos'], ordered: true, deps: ['saved'], rows: (s) => at(s.saved) },
  { table: 'saved_meal_items', key: ['meal_id', 'pos'], cols: ['kind', 'ref', 'qty'], deps: ['saved'], rows: (s) => s.saved.flatMap((m) => m.items.map((x, pos) => ({ ...x, meal_id: m.id, pos }))) },
  {
    table: 'shopping_items', key: ['kind', 'id'], cols: ['name', 'checked', 'pos'], ordered: true, deps: ['checked', 'removed', 'extras'],
    rows: (s) => at([...uniq(s.checked).map((id) => ({ kind: 'checked', id })), ...uniq(s.removed).map((id) => ({ kind: 'removed', id })), ...s.extras.map((x) => ({ ...x, kind: 'extra' }))]),
  },
  { table: 'pantry', key: ['recipe_id', 'food_id'], cols: [], deps: ['pantry'], rows: (s) => Object.entries(s.pantry).flatMap(([recipe_id, l]) => uniq(l).map((food_id) => ({ recipe_id, food_id }))) },
  {
    table: 'planned_workouts', key: ['date'], cols: ['workout_id', 'name', 'minutes', 'time', 'done', 'manual'], deps: ['training', 'trainingManual'],
    rows: (s) => Object.entries(s.training).map(([date, t]) => ({ date, manual: s.trainingManual.includes(date), ...(t ? { workout_id: t.workout.id, name: t.workout.name, minutes: t.workout.minutes, time: t.time, done: t.done } : {}) })),
  },
  { table: 'planned_workout_lines', key: ['date', 'pos'], cols: ['exercise_id', 'sets', 'reps', 'weighted', 'seconds'], deps: ['training'], rows: (s) => Object.entries(s.training).flatMap(([date, t]) => (t?.workout.lines ?? []).map((l, pos) => ({ ...l, exercise_id: l.id, date, pos }))) },
  { table: 'workout_sessions', key: ['id'], cols: ['date', 'workout', 'seconds', 'pos'], ordered: true, deps: ['sessions'], rows: (s) => at(s.sessions) },
  { table: 'workout_session_exercises', key: ['session_id', 'line'], cols: ['exercise_id'], deps: ['sessions'], rows: (s) => s.sessions.flatMap((x) => x.lines.map((l, line) => ({ session_id: x.id, line, exercise_id: l.id }))) },
  { table: 'workout_sets', key: ['session_id', 'line', 'pos'], cols: ['reps', 'kg', 'done'], deps: ['sessions'], rows: (s) => s.sessions.flatMap((x) => x.lines.flatMap((l, line) => l.sets.map((y, pos) => ({ ...y, session_id: x.id, line, pos })))) },
  { table: 'weights', key: ['date'], cols: ['value', 'note'], deps: ['weights'], rows: (s) => s.weights.map((p) => ({ date: p.date, value: p.v, note: p.note })) },
  { table: 'measures', key: ['measure_id', 'date'], cols: ['value', 'note'], deps: ['measures'], rows: (s) => s.measures.flatMap((m) => m.points.map((p) => ({ measure_id: m.id, date: p.date, value: p.v, note: p.note }))) },
  { table: 'measure_targets', key: ['measure_id'], cols: ['target'], deps: ['measures'], rows: (s) => s.measures.filter((m) => m.target !== undefined).map((m) => ({ measure_id: m.id, target: m.target })) },
  { table: 'sleep', key: ['date'], cols: ['hours', 'quality'], deps: ['sleep', 'sleepQuality'], rows: (s) => uniq([...Object.keys(s.sleep), ...Object.keys(s.sleepQuality)]).map((date) => ({ date, hours: s.sleep[date], quality: s.sleepQuality[date] })) },
  { table: 'water', key: ['date'], cols: ['glasses'], deps: ['water'], rows: (s) => Object.entries(s.water).map(([date, glasses]) => ({ date, glasses })) },
  { table: 'moods', key: ['date'], cols: ['mood'], deps: ['mood'], rows: (s) => Object.entries(s.mood).map(([date, mood]) => ({ date, mood })) },
  { table: 'habits', key: ['id'], cols: ['icon', 'name', 'sub', 'since', 'pos'], ordered: true, deps: ['habits'], rows: (s) => at(s.habits) },
  { table: 'habit_logs', key: ['habit_id', 'date'], cols: [], deps: ['habits'], rows: (s) => s.habits.flatMap((h) => uniq(h.done).map((date) => ({ habit_id: h.id, date }))) },
  {
    table: 'favorites', key: ['kind', 'ref'], cols: ['pos'], ordered: true, deps: ['favFoods', 'favRecipes', 'favExercises'],
    rows: (s) => at(([['food', s.favFoods], ['recipe', s.favRecipes], ['exercise', s.favExercises]] as const).flatMap(([kind, l]) => uniq(l).map((ref) => ({ kind, ref })))),
  },
  { table: 'challenges', key: ['id'], cols: ['value', 'joined'], deps: ['challenges'], rows: (s) => s.challenges },
  { table: 'people', key: ['id'], cols: ['state'], deps: ['people'], rows: (s) => s.people },
  { table: 'tile_likes', key: ['tile_id'], cols: [], deps: ['tileLikes'], rows: (s) => uniq(s.tileLikes).map((tile_id) => ({ tile_id })) },
  {
    table: 'posts', key: ['id'], cols: ['who', 'img', 'at_label', 'text', 'photo', 'photo_pos', 'stats', 'likes', 'liked', 'comments', 'reported', 'pos'], ordered: true, deps: ['posts'],
    rows: (s) => at(s.posts.map((p) => ({ ...p, at_label: p.when, photo_pos: json(p.pos), stats: json(p.stats) }))),
  },
  { table: 'post_comments', key: ['post_id', 'pos'], cols: ['who', 'text', 'me'], deps: ['posts'], rows: (s) => s.posts.flatMap((p) => p.shown.map((c, pos) => ({ ...c, post_id: p.id, pos }))) },
  {
    table: 'drafts', key: [], cols: ['adding_date', 'adding_meal', 'adding_items', 'compose_base', 'compose_meal', 'compose_qty'], deps: ['adding', 'compose'],
    rows: ({ adding: a, compose: c }) => [{ adding_date: a.date, adding_meal: a.meal, adding_items: json(a.items), compose_base: c.base, compose_meal: c.meal, compose_qty: json(c.qty) }],
  },
];

const cell = (v: unknown): Cell => (typeof v === 'boolean' ? Number(v) : typeof v === 'string' ? v : typeof v === 'number' && Number.isFinite(v) ? v : null);
export const allCols = (t: Spec) => [...t.key, ...t.cols];
export const keyOf = (t: Spec, r: Row) => JSON.stringify(t.key.map((k) => r[k]));
export const rowsOf = (t: Spec, s: State): Row[] => t.rows(s).map((r) => Object.fromEntries(allCols(t).map((c) => [c, cell(r[c])])));

/** Lignes à écrire et à effacer pour passer de `old` à `next`. `rows` : contenu de la table après écriture. */
export function diff(t: Spec, old: Row[], next: Row[]) {
  const was = new Map(old.map((r) => [keyOf(t, r), r]));
  let last = -1;
  const rows = !t.ordered ? next : next.map((r): Row => {
    const p = was.get(keyOf(t, r))?.pos;
    last = typeof p === 'number' && p > last ? p : last + 1;
    return { ...r, pos: last };
  });
  const now = new Set(rows.map((r) => keyOf(t, r)));
  if (now.size !== rows.length) throw new Error(`Doublon dans ${t.table}`);
  return {
    rows,
    put: rows.filter((r) => { const o = was.get(keyOf(t, r)); return !o || allCols(t).some((c) => o[c] !== r[c]); }),
    del: old.filter((r) => !now.has(keyOf(t, r))),
  };
}

// ---------- Lignes vers état ----------
const flag = (v: Cell) => v === 1;
const parsed = <T,>(v: Cell, or: T): T => (typeof v === 'string' ? (JSON.parse(v) as T) : or);
/** Champs facultatifs : absents quand la case est vide */
const some = (r: Raw) => Object.fromEntries(Object.entries(r).filter(([, v]) => v !== null && v !== undefined));
const group = (l: Row[], ...k: string[]) => { const m = new Map<string, Row[]>(); for (const r of l) { const id = k.map((x) => r[x]).join('/'); const g = m.get(id); if (g) g.push(r); else m.set(id, [r]); } return (...id: Cell[]) => m.get(id.join('/')) ?? []; };
const item = (r: Row) => ({ kind: r.kind, ref: r.ref, qty: r.qty });
const exerciseName = (id: Cell) => EXERCISES.find((e) => e.id === id)?.name ?? String(id);

export function toState(all: Rows): State {
  const base = initial();
  const by = (t: string) => { const l = all[t] ?? []; return l.length && 'pos' in l[0] ? [...l].sort((a, b) => Number(a.pos) - Number(b.pos)) : l; };
  const list = (t: string, kind: string, col: string) => by(t).filter((r) => r.kind === kind).map((r) => String(r[col]));
  const dates = (t: string, col: string) => Object.fromEntries(by(t).filter((r) => r[col] !== null).map((r) => [r.date, r[col]]));
  const points = (l: Row[]) => [...l].sort((a, b) => String(a.date).localeCompare(String(b.date))).map((r) => ({ date: r.date, v: r.value, ...some({ note: r.note }) }));
  const [p] = by('profiles'), [t] = by('settings'), [d] = by('drafts');
  if (!p || !t) throw new Error('Profil introuvable dans la base');

  const planItems = group(by('meal_plan_items'), 'date', 'meal'), plan: Raw = {};
  for (const r of by('meal_plans')) { const day = (plan[String(r.date)] ??= []) as Raw[][]; day[Number(r.meal)] = planItems(r.date, r.meal).map(item); }
  const lines = group(by('planned_workout_lines'), 'date'), savedItems = group(by('saved_meal_items'), 'meal_id');
  const done = group([...by('workout_session_exercises')].sort((a, b) => Number(a.line) - Number(b.line)), 'session_id'), sets = group(by('workout_sets'), 'session_id', 'line');
  const measures = group(by('measures'), 'measure_id'), goals = group(by('measure_targets'), 'measure_id');
  const logs = group(by('habit_logs'), 'habit_id'), shown = group(by('post_comments'), 'post_id'), pantry: Record<string, string[]> = {};
  for (const r of by('pantry')) (pantry[String(r.recipe_id)] ??= []).push(String(r.food_id));
  const mine = group(by('challenges'), 'id'), people = group(by('people'), 'id');

  const s = {
    ...base, onboarded: flag(p.onboarded),
    user: { name: p.name, age: p.age, sex: p.sex, height: p.height, level: p.level, goal: p.goal, target: p.target },
    settings: {
      kcal: t.kcal, prot: t.prot, carb: t.carb, fat: t.fat, glasses: t.glasses, budget: t.budget, sleep: t.sleep, kcalManual: flag(t.kcal_manual),
      days: parsed(t.days, []), time: t.time, gear: parsed(t.gear, []), visibility: t.visibility,
      notif: { seance: flag(t.notif_seance), eau: flag(t.notif_eau), repas: flag(t.notif_repas), bilan: flag(t.notif_bilan), social: flag(t.notif_social) },
    },
    shopWeek: t.shop_week,
    liked: list('food_preferences', 'liked', 'value'), excluded: list('food_preferences', 'excluded', 'value'), excludedMore: list('food_preferences', 'more', 'value'),
    log: by('meal_entries').map((r) => ({ id: r.id, date: r.date, meal: r.meal, ...item(r), ...some({ label: r.label }) })),
    plan, planManual: by('meal_plans').filter((r) => flag(r.manual)).map((r) => `${r.date}/${r.meal}`),
    training: Object.fromEntries(by('planned_workouts').map((r) => [r.date, r.workout_id === null ? null : {
      workout: { id: r.workout_id, name: r.name, minutes: r.minutes, lines: lines(r.date).map((l) => ({ id: l.exercise_id, name: exerciseName(l.exercise_id), sets: l.sets, reps: l.reps, weighted: flag(l.weighted), ...some({ seconds: l.seconds }) })) },
      time: r.time, done: flag(r.done),
    }])),
    trainingManual: by('planned_workouts').filter((r) => flag(r.manual)).map((r) => String(r.date)),
    sessions: by('workout_sessions').map((r) => ({
      id: r.id, date: r.date, workout: r.workout, seconds: r.seconds,
      lines: done(r.id).map((l) => ({ id: l.exercise_id, name: exerciseName(l.exercise_id), sets: sets(r.id, l.line).map((y) => ({ reps: y.reps, kg: y.kg, done: flag(y.done) })) })),
    })),
    weights: points(by('weights')),
    measures: base.measures.map((m) => ({ ...m, ...some({ target: goals(m.id)[0]?.target }), points: points(measures(m.id)) })),
    sleep: dates('sleep', 'hours'), sleepQuality: dates('sleep', 'quality'), water: dates('water', 'glasses'), mood: dates('moods', 'mood'),
    habits: by('habits').map((h) => ({ id: h.id, icon: h.icon, name: h.name, sub: h.sub, since: h.since, done: logs(h.id).map((r) => String(r.date)).sort() })),
    favFoods: list('favorites', 'food', 'ref'), favRecipes: list('favorites', 'recipe', 'ref'), favExercises: list('favorites', 'exercise', 'ref'),
    pantry, saved: by('saved_meals').map((m) => ({ id: m.id, name: m.name, items: savedItems(m.id).map(item) })),
    checked: list('shopping_items', 'checked', 'id'), removed: list('shopping_items', 'removed', 'id'),
    extras: by('shopping_items').filter((r) => r.kind === 'extra').map((r) => ({ id: r.id, name: r.name, checked: flag(r.checked) })),
    posts: by('posts').map((r) => ({
      id: r.id, who: r.who, when: r.at_label, text: r.text, likes: r.likes, liked: flag(r.liked), comments: r.comments,
      ...some({ img: r.img, photo: r.photo, pos: parsed<Post['pos'] | null>(r.photo_pos, null), stats: parsed<Post['stats'] | null>(r.stats, null), reported: flag(r.reported) || null }),
      shown: shown(r.id).map((c) => ({ who: c.who, text: c.text, ...some({ me: flag(c.me) || null }) }) as Comment),
    })),
    tileLikes: by('tile_likes').map((r) => String(r.tile_id)),
    people: PEOPLE.map((x) => ({ ...x, ...some({ state: people(x.id)[0]?.state }) })),
    challenges: CHALLENGES.map((x) => { const [r] = mine(x.id); return r ? { ...x, value: r.value, joined: flag(r.joined) } : x; }),
    ...(d ? {
      adding: { date: d.adding_date, meal: d.adding_meal, items: parsed(d.adding_items, []) },
      compose: { base: d.compose_base, meal: d.compose_meal, qty: parsed(d.compose_qty, {}) },
    } : {}),
  };
  // Les cases viennent de la base sous un type large ; leur contenu a été écrit à partir d'un State
  return s as unknown as State;
}

/** Texte identique pour deux états équivalents : sert à vérifier la copie des anciennes sauvegardes */
export function fingerprint(s: State): string {
  const set = (l: string[]) => uniq(l).sort();
  const id = (x: { id: string }) => x.id, byId = <T extends { id: string }>(l: T[]) => [...l].sort((a, b) => a.id.localeCompare(b.id));
  const known: Raw = {};
  for (const k of Object.keys(initial()) as (keyof State)[]) known[k] = s[k];
  const line = <T extends { name: string }>({ name: _, ...x }: T) => x;
  const view: Raw = {
    ...known,
    liked: uniq(s.liked), excluded: uniq(s.excluded), excludedMore: uniq(s.excludedMore), favFoods: uniq(s.favFoods), favRecipes: uniq(s.favRecipes), favExercises: uniq(s.favExercises),
    checked: set(s.checked), removed: set(s.removed), tileLikes: set(s.tileLikes), planManual: set(s.planManual), trainingManual: set(s.trainingManual),
    pantry: Object.fromEntries(Object.entries(s.pantry).filter(([, l]) => l.length).map(([k, l]) => [k, set(l)])),
    habits: s.habits.map((h) => ({ ...h, done: set(h.done) })),
    weights: [...s.weights].sort((a, b) => a.date.localeCompare(b.date)),
    // Catalogue de l'application : seuls l'identifiant et les choix de l'utilisateur comptent
    measures: byId(s.measures).map((m) => ({ id: m.id, target: m.target, points: [...m.points].sort((a, b) => a.date.localeCompare(b.date)) })),
    people: byId(s.people).map((x) => [id(x), x.state]), challenges: byId(s.challenges).map((x) => [id(x), x.value, x.joined]),
    training: Object.fromEntries(Object.entries(s.training).map(([d, t]) => [d, t ? { ...t, workout: { ...t.workout, lines: t.workout.lines.map(line) } } : 'repos'])),
    sessions: s.sessions.map((x) => ({ ...x, lines: x.lines.map(line) })),
  };
  const clean = (v: unknown): unknown => (Array.isArray(v) ? v.map(clean) : v && typeof v === 'object'
    ? Object.fromEntries(Object.entries(v).filter(([k, x]) => x !== null && x !== undefined && !((k === 'reported' || k === 'me') && x === false)).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, clean(x)])) : v);
  return JSON.stringify(clean(view));
}
