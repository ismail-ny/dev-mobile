import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { EXERCISES, exercise, type Exercise, type WorkoutLine } from '../data/exercises';
import { food } from '../data/foods';
import type { MealIndex } from '../data/recipes';
import { clock, fr, itemsTotals, matches } from '../lib/calc';
import { dateLabel, dayName, dayNum, dayShort, rangeLabel, today, weekOf } from '../lib/dates';
import { buildWorkout, KINDS, kindFor } from '../lib/plan';
import { useNav, useParams } from '../nav';
import { athlete, dayComplete, dayItems, entries, lastSets, mealDone, plan, planTitle, setTraining, tasks, toggle, toggleMeal, uid, upcoming, useStore, type SetRow } from '../store';
import { C, FONT } from '../theme';
import { Bar, Btn, Card, Check, Chip, Chips, Col, Confirm, Dark, DarkBtn, DarkHead, Empty, Fill, Grid, H1, H2, Icon, IconBtn, line, Link, Nav, Option, Pad, Photo, Picker, Row, Screen, Search, Sheet, Thumb, Txt } from '../ui';
import { recipe } from '../data/recipes';

const LETTER = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
export function Week({ sel, onSel }: { sel: string; onSel: (d: string) => void }) {
  const { s } = useStore();
  const days = weekOf(today());
  return (
    <Card style={{ padding: 8, flexDirection: 'row', gap: 2 }}>
      {LETTER.map((l, i) => {
        const d = days[i], on = d === sel;
        return (
          <Pressable key={d} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`${dayName(d)} ${dateLabel(d)}`} onPress={() => onSel(d)} style={{ flex: 1, alignItems: 'center', gap: 3, paddingTop: 9, paddingBottom: 8, borderRadius: 12, backgroundColor: on ? C.dark : 'transparent' }}>
            <Txt s={12} lh={16} c={on ? C.onDark : C.mute}>{l}</Txt><Txt s={17} lh={22} w={600} c={on ? C.white : C.text}>{dayNum(d)}</Txt>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: dayComplete(s, d) ? C.ok : on ? C.white : C.field }} />
          </Pressable>
        );
      })}
    </Card>
  );
}
const MEAL_LABEL = ['Petit-déjeuner', 'Déjeuner', 'Collation', 'Dîner'];

export function Programme() {
  const nav = useNav();
  const { s, set } = useStore();
  const [day, setDay] = useState(today);
  const [move, setMove] = useState(false);
  const [swap, setSwap] = useState(false);
  const now = today(), week = weekOf(now), t = tasks(s), tr = s.training[day] ?? null, w = tr?.workout ?? null;
  const count = [0, 1, 2, 3].filter((m) => plan(s, day)[m].length || mealDone(s, day, m)).length;
  const meal = (m: MealIndex) => {
    const items = plan(s, day)[m].length ? plan(s, day)[m] : entries(s, day, m);
    if (!items.length) return null;
    const title = planTitle(items), it = items[0];
    return (
      <Row key={m} gap={12} style={[{ paddingVertical: 10 }, line(m)]}>
        {it.kind === 'recipe' ? <Photo n={recipe(it.ref).photo ?? recipe(it.ref).cut ?? 'poulet'} w={60} h={60} r={10} /> : <Thumb n={food(it.ref).img} letter={food(it.ref).name} s={60} r={10} />}
        <Fill><Txt s={15} lh={20} w={600}>{title}</Txt><Txt s={13} lh={18} c={C.mute}>{MEAL_LABEL[m]}</Txt></Fill>
        <Check on={mealDone(s, day, m)} label={`Marquer « ${title} » comme réalisé`} onPress={() => set((x) => toggleMeal(x, day, m))} />
      </Row>
    );
  };
  const free = upcoming(now).filter((d) => d !== day && !s.training[d]);
  return (
    <Screen tab="p" top={C.dark} light>
      <Dark b={66}><DarkHead sub={rangeLabel(week[0], week[6])} title="Ma semaine"><DarkBtn n="dumb" label="Catalogue d’exercices" onPress={() => nav.navigate('Exercices')} /><DarkBtn n="plus" label="Ajouter une activité" onPress={() => setSwap(true)} /></DarkHead></Dark>
      <Pad t={0} style={{ marginTop: -46 }}>
        <Week sel={day} onSel={setDay} />
        <Col gap={8}><Row between><Txt w={500}>Réalisé cette semaine</Txt><Txt c={C.mute}>{`${t.done} ${t.done > 1 ? 'tâches' : 'tâche'} sur ${t.total}`}</Txt></Row><Bar v={t.total ? (t.done / t.total) * 100 : 0} c={C.ok} /></Col>
        <Card style={{ paddingTop: 14, paddingHorizontal: 16, paddingBottom: 6 }}>
          <H2>{`${dayName(day)} ${dayNum(day)}`}</H2>
          <Txt c={C.mute} style={{ marginBottom: 6 }}>{`${tr ? '1 séance' : 'Repos'} · ${count} repas · ${fr(itemsTotals(dayItems(s, day)).kcal)} kcal ${day < now ? 'notées' : 'prévues'}`}</Txt>
          {([0, 1, 2] as MealIndex[]).map(meal)}
          {tr && w ? (
            <Col gap={10} style={[{ paddingVertical: 12 }, line(1)]}>
              <Row gap={12}>
                <Photo n={exercise(w.lines[0].id).img} w={60} h={60} r={10} pos={['50%', '20%']} />
                <Fill><Txt s={15} lh={20} w={600}>{w.name}</Txt><Txt s={13} lh={18} c={C.mute}>{`Séance · ${tr.time} · ${w.minutes} min`}</Txt></Fill>
                <Check on={tr.done} label={`Marquer « ${w.name} » comme réalisé`} onPress={() => set((x) => setTraining(x, day, { ...tr, done: !tr.done }))} />
              </Row>
              {tr.done ? null : <Row gap={8}><Btn small kind="s" icon="cal" style={{ flex: 1 }} onPress={() => setMove(true)}>Déplacer</Btn><Btn small kind="s" icon="swap" style={{ flex: 1 }} onPress={() => setSwap(true)}>Remplacer</Btn></Row>}
            </Col>
          ) : null}
          {meal(3)}
        </Card>
        <ExerciseStrip first={w?.lines.map((l) => l.id)} />
        <View>
          <H2>Le reste de la semaine</H2>
          <View style={{ marginTop: 6 }}>
            {upcoming(now).filter((d) => d !== day).map((i, k) => {
              const y = s.training[i]?.workout ?? null;
              return (
                <Pressable key={i} accessibilityRole="button" onPress={() => setDay(i)} style={[{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13 }, line(k)]}>
                  <Txt w={500} c={C.mute} style={{ width: 58 }}>{`${dayShort(i)}. ${dayNum(i)}`}</Txt><Txt s={15} w={500} style={{ flex: 1 }}>{y ? y.name : 'Repos'}</Txt><Txt c={C.mute}>{y ? `${y.minutes} min` : ''}</Txt>
                </Pressable>
              );
            })}
          </View>
        </View>
        <Btn icon="cart" onPress={() => nav.navigate('Courses')}>Générer la liste de courses</Btn>
      </Pad>
      <Sheet open={move} onClose={() => setMove(false)} title="Déplacer la séance">
        <View>{free.length ? free.map((i, k) => <Option key={i} i={k} onPress={() => { set((x) => { const a = { ...x, ...setTraining(x, day, null) }; return { ...setTraining(x, day, null), ...setTraining(a, i, tr) }; }); setMove(false); setDay(i); }}>{`${dayName(i)} ${dateLabel(i)}`}</Option>) : <Txt>Aucun jour de repos libre cette semaine.</Txt>}</View>
      </Sheet>
      <Sheet open={swap} onClose={() => setSwap(false)} title={`${dayName(day)} : choisir une activité`}>
        <View>
          {KINDS.map((k) => buildWorkout(k, athlete(s))).map((x, i) => <Option key={x.id} i={i} on={w?.id === x.id} onPress={() => { set((y) => setTraining(y, day, { workout: x, time: tr?.time ?? y.settings.time, done: false })); setSwap(false); }}>{`${x.name} · ${x.minutes} min`}</Option>)}
          <Option i={1} on={!tr} onPress={() => { set((y) => setTraining(y, day, null)); setSwap(false); }}>Repos</Option>
        </View>
      </Sheet>
    </Screen>
  );
}

/** Bande de photos : les exercices d'une séance d'abord, puis les autres */
export function ExerciseStrip({ first = [] }: { first?: string[] }) {
  const nav = useNav();
  const [g, setG] = useState('Tous');
  const rank = (e: Exercise) => (first.includes(e.id) ? first.indexOf(e.id) : 99);
  const list = EXERCISES.filter((e) => g === 'Tous' || e.group === g).sort((a, b) => rank(a) - rank(b));
  return (
    <Col gap={12}>
      <H2 action={`Voir les ${EXERCISES.length}`} onPress={() => nav.navigate('Exercices')}>Exercices</H2>
      <Chips>{['Tous', ...new Set(EXERCISES.map((e) => e.group))].map((x) => <Chip key={x} on={x === g} onPress={() => setG(x)}>{x}</Chip>)}</Chips>
      <ScrollView key={g} horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 3, gap: 12 }}>
        {list.map((e) => (
          <Card key={e.id} onPress={() => nav.navigate('Exercice', { id: e.id })} label={e.name} style={{ width: 196, overflow: 'hidden' }}>
            <Photo n={e.img} h={140} pos={e.pos} />
            <Col gap={2} style={{ paddingTop: 11, paddingHorizontal: 12, paddingBottom: 13 }}><Txt s={15} lh={20} w={600} c={C.dark} lines={1}>{e.name}</Txt><Txt s={13} lh={18} c={C.mute} lines={1}>{e.muscles}</Txt><Txt s={13} lh={18} c={C.mute}>{`${e.duration} · ${e.level}`}</Txt></Col>
          </Card>
        ))}
      </ScrollView>
    </Col>
  );
}

export function Exercices() {
  const nav = useNav();
  const { s } = useStore();
  const [q, setQ] = useState('');
  const [m, setM] = useState<string | null>(null);
  const [n, setN] = useState<string | null>(null);
  const [k, setK] = useState<string | null>(null);
  const [y, setY] = useState<string | null>(null);
  const [fav, setFav] = useState(false);
  const uniq = (f: (e: Exercise) => string) => [...new Set(EXERCISES.map(f))];
  const list = EXERCISES.filter((e) => matches(e.name, q) && (!m || e.group === m) && (!n || e.level === n) && (!k || e.kit === k) && (!y || e.type === y) && (!fav || s.favExercises.includes(e.id)));
  return (
    <Screen tab="p">
      <Nav title="Exercices" />
      <Pad gap={16}>
        <Search ph="Rechercher un exercice" value={q} onChange={setQ} right={<IconBtn n={fav ? 'heart' : 'filter'} label={fav ? 'Afficher tous les exercices' : 'Afficher mes favoris'} bg={C.soft} c={C.main} s={48} fill={fav ? C.main : undefined} onPress={() => setFav(!fav)} />} />
        <Chips><Picker label="Muscle" all="Tous les muscles" options={uniq((e) => e.group)} value={m} onChange={setM} always /><Picker label="Niveau" all="Tous les niveaux" options={uniq((e) => e.level)} value={n} onChange={setN} /><Picker label="Matériel" all="Avec ou sans matériel" options={uniq((e) => e.kit)} value={k} onChange={setK} /><Picker label="Type" all="Tous les types" options={uniq((e) => e.type)} value={y} onChange={setY} /></Chips>
        <Txt s={13} c={C.mute} style={{ marginTop: -4, marginBottom: -8 }}>{`${list.length} ${list.length > 1 ? 'exercices' : 'exercice'}`}</Txt>
        {list.length ? (
          <Grid cols={2} gap={12}>
            {list.map((e) => (
              <Card key={e.id} onPress={() => nav.navigate('Exercice', { id: e.id })} label={e.name} style={{ flex: 1, overflow: 'hidden' }}>
                <Photo n={e.img} h={118} pos={e.pos} />
                <Col gap={3} style={{ paddingTop: 11, paddingHorizontal: 12, paddingBottom: 13 }}><Txt s={15} lh={20} w={600} c={C.dark}>{e.name}</Txt><Txt s={13} lh={18} c={C.mute}>{`${e.muscles} · ${e.gear}`}</Txt><Txt s={13} lh={18} c={C.mute}>{`${e.duration} · ${e.level}`}</Txt></Col>
              </Card>
            ))}
          </Grid>
        ) : <Empty>Aucun exercice ne correspond. Retire un filtre.</Empty>}
      </Pad>
    </Screen>
  );
}

function Fiche({ e }: { e: Exercise }) {
  const nav = useNav();
  const { s, set } = useStore();
  const [pick, setPick] = useState(false);
  const [msg, setMsg] = useState('');
  const lack = e.needs.filter((x) => !s.settings.gear.includes(x));
  const add = (d: string) => {
    const kind = kindFor(e), base = buildWorkout(kind, athlete(s)), w = base.lines.some((l) => l.id === e.id) ? base : buildWorkout(kind, athlete(s), e);
    set((x) => setTraining(x, d, { workout: w, time: x.training[d]?.time ?? x.settings.time, done: false }));
    setPick(false);
    setMsg(`Séance « ${w.name} » prévue ${dayName(d).toLowerCase()} ${dateLabel(d)}. Elle contient cet exercice.`);
  };
  return (
    <>
      <Pad gap={24} t={20} b={28}>
        <View><H1>{e.name}</H1><Txt s={15} style={{ marginTop: 6 }}>{e.intro}</Txt></View>
        <View>{[['Muscles', e.musclesFull], ['Matériel', e.gearFull], ['Niveau', e.level], ['Repère', e.plan]].map(([a, b]) => <Row key={a} between gap={16} style={[{ paddingVertical: 12, alignItems: 'flex-start' }, line(1)]}><Txt c={C.mute} style={{ flexShrink: 0 }}>{a}</Txt><Txt w={500} style={{ textAlign: 'right' }}>{b}</Txt></Row>)}</View>
        <Col gap={12}><H2>Étapes</H2>{e.steps.map((x, i) => <Row key={i} gap={14} style={{ alignItems: 'flex-start' }}><Txt s={15} w={600} c={C.main} style={{ width: 14 }}>{i + 1}</Txt><Txt s={15} style={{ flex: 1 }}>{x}</Txt></Row>)}</Col>
        <Col gap={10}><H2>Erreurs à éviter</H2>{e.errors.map((x) => <Row key={x} gap={12} style={{ alignItems: 'flex-start' }}><Icon n="x" s={18} c={C.red} /><Txt s={15} style={{ flex: 1, marginTop: -2 }}>{x}</Txt></Row>)}</Col>
        <Txt s={13} c={C.mute}>En cas de douleur, arrête l’exercice et demande l’avis d’un professionnel de santé.</Txt>
        {lack.length ? <Txt w={500} c={C.warnText}>{`Il te faut : ${lack.join(', ').toLowerCase()}. Ce matériel n’est pas dans ton profil.`}</Txt> : null}
        {msg ? <Txt w={500} c={C.okText}>{msg}</Txt> : null}
        <Btn icon="plus" onPress={() => setPick(true)}>Ajouter au programme</Btn>
      </Pad>
      <Sheet open={pick} onClose={() => setPick(false)} title="Quel jour ?"><View>{upcoming().map((d, k) => <Option key={d} i={k} onPress={() => add(d)}>{`${dayName(d)} ${dateLabel(d)}`}</Option>)}</View><Btn kind="o" onPress={() => { setPick(false); nav.navigate('Programme'); }}>Voir ma semaine</Btn></Sheet>
    </>
  );
}
const Heart = ({ id, bg }: { id: string; bg?: string }) => { const { s, set } = useStore(); const on = s.favExercises.includes(id); return <IconBtn n="heart" label={on ? 'Retirer des favoris' : 'Ajouter aux favoris'} bg={bg} c={C.main} fill={on ? C.main : undefined} onPress={() => set((x) => ({ favExercises: toggle(x.favExercises, id) }))} />; };

export function Exercice() {
  const nav = useNav();
  const { id } = useParams<'Exercice'>();
  const e = exercise(id);
  return (
    <Screen bg={C.white}>
      <View>
        <Photo n={e.img} h={440} pos={e.id === 'squat' ? ['50%', '60%'] : e.pos} />
        <IconBtn n="back" label="Retour" bg={C.white} onPress={() => nav.goBack()} style={{ position: 'absolute', left: 10, top: 12 }} />
        <View style={{ position: 'absolute', right: 10, top: 12 }}><Heart id={id} bg={C.white} /></View>
      </View>
      <Fiche e={e} />
    </Screen>
  );
}

const REST = 90;
/** Lignes à remplir : la charge reprend celle de la dernière séance, jamais une valeur inventée */
const rows = (x: WorkoutLine, last: SetRow[] | null): SetRow[] => Array.from({ length: x.sets }, (_, i) => ({ reps: String(x.seconds ?? x.reps), kg: x.weighted ? last?.[Math.min(i, last.length - 1)].kg ?? '' : '–', done: false }));
const lastText = (x: WorkoutLine, l: SetRow[] | null) => (l ? `${l.length} × ${l[0].reps}${x.seconds ? ' s' : ''}${x.weighted && l[0].kg ? ` à ${l[0].kg} kg` : ''}` : 'pas encore notée');
export function Seance() {
  const nav = useNav();
  const { s, set } = useStore();
  const [date] = useState(today);
  const [w] = useState(() => s.training[date]?.workout ?? buildWorkout('complet', athlete(s)));
  const [cur, setCur] = useState(0);
  const [data, setData] = useState<SetRow[][]>(() => w.lines.map((l) => rows(l, lastSets(s, l.id))));
  const start = useRef(Date.now());
  const [now, setNow] = useState(Date.now());
  const [restEnd, setRestEnd] = useState<number | null>(null);
  const [quit, setQuit] = useState(false);
  const [end, setEnd] = useState(false);
  const [more, setMore] = useState(false);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t); }, []);
  const secs = Math.max(0, Math.floor((now - start.current) / 1000));
  const rest = restEnd ? Math.max(0, Math.ceil((restEnd - now) / 1000)) : 0;
  const x = w.lines[cur], sets = data[cur], next = sets.findIndex((y) => !y.done);
  const change = (i: number, p: Partial<SetRow>) => setData(data.map((d, k) => (k === cur ? d.map((y, j) => (j === i ? { ...y, ...p } : y)) : d)));
  const valid = (i: number) => {
    const on = !sets[i].done;
    change(i, { done: on });
    if (on) setRestEnd(Date.now() + REST * 1000);
    if (on && sets.every((y, j) => j === i || y.done) && cur < w.lines.length - 1) setCur(cur + 1);
  };
  const doneSets = data.flat().filter((y) => y.done).length;
  const finish = () => {
    set((p) => ({
      sessions: [...p.sessions, { id: uid(), date, workout: w.name, seconds: secs, lines: w.lines.map((l, i) => ({ id: l.id, name: l.name, sets: data[i].filter((y) => y.done) })) }],
      ...setTraining(p, date, { workout: w, time: p.training[date]?.time ?? p.settings.time, done: true }),
    }));
    nav.reset({ index: 0, routes: [{ name: 'Accueil' }] });
  };
  const cell = (i: number, k: 'reps' | 'kg', lab: string) => {
    const d = sets[i].done, fixed = k === 'kg' && !x.weighted;
    return <TextInput accessibilityLabel={`${lab}, série ${i + 1}`} value={sets[i][k]} editable={!d && !fixed} keyboardType="decimal-pad" selectTextOnFocus onChangeText={(v) => change(i, { [k]: v })} style={{ flex: 1, minWidth: 0, height: 44, textAlign: 'center', borderWidth: 1, borderRadius: 10, borderColor: d ? 'transparent' : C.field, backgroundColor: d ? 'transparent' : C.white, fontFamily: FONT[600], fontSize: 16, color: C.text }} />;
  };
  const pill = { height: 48, borderRadius: 24, alignItems: 'center' as const, justifyContent: 'center' as const };
  return (
    <Screen>
      <Row between style={{ paddingTop: 14, paddingHorizontal: 10, paddingBottom: 6 }}><IconBtn n="x" label="Quitter la séance" onPress={() => (doneSets ? setQuit(true) : nav.goBack())} /><View><Txt s={17} w={600} c={C.dark} center>{w.name}</Txt><Txt s={13} c={C.mute} center>{`${clock(secs)} écoulées`}</Txt></View><IconBtn n="more" label="Choisir un autre exercice" onPress={() => setMore(true)} /></Row>
      <Pad t={6} b={20}>
        <Row between gap={14} style={{ paddingVertical: 16, paddingLeft: 20, paddingRight: 16, borderRadius: 16, backgroundColor: C.dark }}>
          <View><Txt c={C.onDark}>Repos</Txt><Txt s={44} lh={48} w={600} ls={-0.03} c={C.white} style={{ fontVariant: ['tabular-nums'] }}>{clock(restEnd ? rest : REST)}</Txt></View>
          <Row gap={8}>
            <Pressable accessibilityRole="button" onPress={() => setRestEnd(Math.max(restEnd ?? 0, Date.now()) + 30000)} style={[pill, { minWidth: 64, borderWidth: 1, borderColor: '#7F9885' }]}><Txt s={15} w={600} c={C.white}>+30 s</Txt></Pressable>
            <Pressable accessibilityRole="button" onPress={() => setRestEnd(rest > 0 ? null : Date.now() + REST * 1000)} style={[pill, { paddingHorizontal: 18, backgroundColor: C.white }]}><Txt s={15} w={600} c={C.dark}>{rest > 0 ? 'Passer' : 'Lancer'}</Txt></Pressable>
          </Row>
        </Row>
        <Card gap={4} style={{ paddingTop: 16, paddingHorizontal: 10, paddingBottom: 12 }}>
          <Photo n={exercise(x.id).img} h={150} r={12} pos={exercise(x.id).pos ?? ['50%', '35%']} style={{ marginTop: -6, marginBottom: 10 }} />
          <View style={{ paddingHorizontal: 8, paddingBottom: 8 }}><Row between><Txt s={18} w={600} c={C.dark}>{x.name}</Txt><Link w={500} onPress={() => nav.navigate('Exercice', { id: x.id })}>Voir la fiche</Link></Row><Txt c={C.mute}>{`Dernière fois : ${lastText(x, lastSets(s, x.id))}`}</Txt></View>
          <Row gap={10} style={{ paddingHorizontal: 8 }}>{['Série', x.seconds ? 'Secondes' : 'Rép.', 'Charge (kg)', 'Fait'].map((y, i) => <View key={y} style={i === 0 || i === 3 ? { width: 44 } : { flex: 1 }}><Txt s={12} w={500} c={C.mute} center>{y}</Txt></View>)}</Row>
          {sets.map((y, i) => (
            <Row key={i} gap={10} style={{ paddingVertical: 6, paddingHorizontal: 8, borderRadius: 14, backgroundColor: i === next ? C.soft : 'transparent' }}>
              <View style={{ width: 44 }}><Txt s={16} w={600} c={i === next ? C.dark : C.mute} center>{i + 1}</Txt></View>
              {cell(i, 'reps', x.seconds ? 'Secondes' : 'Répétitions')}{cell(i, 'kg', 'Charge en kg')}
              <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: y.done }} accessibilityLabel={y.done ? `Série ${i + 1} validée` : `Valider la série ${i + 1}`} onPress={() => valid(i)} style={{ width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: y.done ? C.ok : i === next ? C.main : C.white, borderWidth: !y.done && i !== next ? 1.5 : 0, borderColor: C.field }}>{y.done || i === next ? <Icon n="check" c={C.white} w={2.6} /> : null}</Pressable>
            </Row>
          ))}
          <Btn small kind="s" style={{ marginTop: 8, marginHorizontal: 8, marginBottom: 4 }} onPress={() => setData(data.map((d, k) => (k === cur ? [...d, { ...d[d.length - 1], done: false }] : d)))}>Ajouter une série</Btn>
        </Card>
        {cur < w.lines.length - 1 ? (
          <View><H2>Ensuite</H2><View style={{ marginTop: 6 }}>{w.lines.slice(cur + 1).map((y, i) => <Pressable key={y.name} accessibilityRole="button" onPress={() => setCur(cur + 1 + i)} style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }, line(i)]}><Photo n={exercise(y.id).img} w={56} h={56} r={10} pos={exercise(y.id).pos} /><Txt s={15} w={500} style={{ flex: 1 }}>{y.name}</Txt><Txt c={C.mute}>{y.seconds ? `${y.sets} × ${y.seconds} s` : `${y.sets} × ${y.reps}`}</Txt></Pressable>)}</View></View>
        ) : null}
      </Pad>
      <Pad t={0} b={28} style={{ marginTop: 'auto' }}><Btn kind="o" onPress={() => setEnd(true)}>Terminer la séance</Btn></Pad>
      <Confirm open={quit} onClose={() => setQuit(false)} title="Quitter la séance ?" text="Les séries déjà validées ne seront pas enregistrées." cta="Quitter sans enregistrer" red onOk={() => nav.goBack()} />
      <Confirm open={end} onClose={() => setEnd(false)} title="Terminer la séance ?" text={doneSets ? `${doneSets} ${doneSets > 1 ? 'séries validées' : 'série validée'} en ${clock(secs)}. La séance sera ajoutée à ton historique.` : 'Aucune série n’est validée. La séance sera quand même marquée comme faite.'} cta="Terminer et enregistrer" onOk={finish} />
      <Sheet open={more} onClose={() => setMore(false)} title="Exercices de la séance"><View>{w.lines.map((l, i) => <Option key={l.name} i={i} on={i === cur} onPress={() => { setCur(i); setMore(false); }}>{`${l.name} · ${data[i].filter((y) => y.done).length} sur ${data[i].length}`}</Option>)}</View></Sheet>
    </Screen>
  );
}
