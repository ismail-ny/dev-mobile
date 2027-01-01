import React, { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Share, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Path, Text as SText } from 'react-native-svg';
import { Bars, Curve, Glass, Spark } from '../charts';
import type { IconName } from '../icons';
import { bmi, dh, fr, frAuto, hm, itemsTotals, signed } from '../lib/calc';
import { addDays, DAY_SHORT, dateLabel, dateShort, dayName, dayShort, dow, lastDays, monthLength, monthShort, rangeLabel, today, weekOf } from '../lib/dates';
import { targetError } from '../lib/plan';
import { useNav, useParams, type Routes } from '../nav';
import { addPoint, bestLoad, change, dayItems, eaten, habitDone, habitLevel, habitStreak, lastV, mealsLogged, sessionsByWeek, sessionsDone, setWater, toggleHabit, uid, useStore, weight, type Habit, type MeasureId, type Point } from '../store';
import { C, FONT } from '../theme';
import { Ask, Bar, between, Btn, Card, Check, Chip, Chips, Col, Dark, DarkBtn, DarkHead, Field, Fill, Grid, H1, H2, Icon, IconBtn, line, Link, Nav, num, Option, Pad, Ring, Row, Screen, Seg, Sheet, Stats, Txt } from '../ui';
import { Week } from './entrainement';

const Tile = ({ i, t, v, s, onPress, children }: { i: IconName; t: string; v: string; s: string; onPress: () => void; children?: React.ReactNode }) => (
  <Card gap={10} onPress={onPress} label={`${t} : ${v}`} style={{ flex: 1, padding: 16 }}><Row gap={8}><Icon n={i} s={20} c={C.main} /><Txt w={500}>{t}</Txt></Row><View><Txt s={23} lh={28} w={600} ls={-0.02} c={C.dark}>{v}</Txt><Txt s={13} lh={18} c={C.mute}>{s}</Txt></View>{children}</Card>
);
const avg = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0);
/** Valeurs notées parmi ces jours */
const noted = (r: Record<string, number>, days: string[]) => days.map((d) => r[d]).filter((v): v is number => v !== undefined);
const delta = (p: Point[], days: number, u: string) => { const c = change(p, days); return c ? `${signed(c.d)}${signed(c.d) === 'stable' ? '' : ` ${u}`} depuis le ${dateShort(c.from)}` : p.length ? 'première mesure' : 'à mesurer'; };

function Imc() {
  const { s } = useStore();
  if (s.user.age < 18) return <Txt c={C.mute}>L’IMC de ce repère concerne les adultes. Avant 18 ans, demande l’avis d’un professionnel de santé.</Txt>;
  const v = bmi(weight(s), s.user.height), at = Math.max(0, Math.min(100, ((v - 15) / 20) * 100));
  return (
    <View>
      <Row between><Txt s={15} w={500}>IMC</Txt><Txt s={17} w={600} c={C.dark}>{fr(v, 1)}</Txt></Row>
      <View style={{ flexDirection: 'row', gap: 3, marginTop: 10, marginBottom: 6 }}>
        {[[3.5, '#DADFD0'], [6.5, C.main], [5, '#E6BE72'], [5, '#DADFD0']].map(([f, c], i) => <View key={i} style={{ flex: f as number, height: 8, borderRadius: 4, backgroundColor: c as string }} />)}
        <View style={{ position: 'absolute', left: `${at}%`, top: -4, width: 8, height: 16, marginLeft: -2, borderRadius: 4, backgroundColor: C.text, borderWidth: 2, borderColor: C.white }} />
      </View>
      <View style={{ height: 17 }}>{([['15', 0], ['18,5', 17.5], ['25', 50], ['30', 75], ['35', 100]] as const).map(([t, q]) => <View key={t} style={q === 100 ? { position: 'absolute', right: 0 } : { position: 'absolute', left: `${q}%`, width: 40, marginLeft: q ? -20 : 0, alignItems: q ? 'center' : 'flex-start' }}><Txt s={12} lh={17} c={C.mute}>{t}</Txt></View>)}</View>
      <Txt s={13} c={C.mute} style={{ marginTop: 8 }}>Repère général : l’IMC ne mesure pas la composition corporelle et n’est pas un diagnostic.</Txt>
    </View>
  );
}

export function Sante() {
  const nav = useNav();
  const { s, set } = useStore();
  const now = today(), G = s.settings.glasses, w = s.water[now] ?? 0, done = s.habits.filter((h) => habitDone(s, h)).length, n = s.habits.length;
  const kg = s.weights, taille = s.measures[0].points, tv = lastV(taille), sl = lastDays(now, 7).map((d) => s.sleep[d] ?? 0), night = s.sleep[now], mx = Math.max(...sl, 1), tr = s.training[now];
  const todo = [w < G ? `${G - w} ${G - w > 1 ? 'verres' : 'verre'} d’eau` : '', tr && !tr.done ? `ta séance de ${tr.time}` : ''].filter(Boolean);
  return (
    <Screen tab="u" top={C.dark} light>
      <Dark b={78}><DarkHead sub={`${dayName(now)} ${dateLabel(now)}`} title="Santé"><DarkBtn n="plus" label="Ajouter une mesure" onPress={() => nav.navigate('AjoutMesure')} /></DarkHead></Dark>
      <Pad gap={14} t={0}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 18, padding: 18, marginTop: -58 }}>
          <Ring v={n ? (done / n) * 100 : 0} s={104} sw={11} label={`${done} habitudes sur ${n}`}><Txt s={24} lh={28} w={600} c={C.dark}>{`${done} / ${n}`}</Txt><Txt s={12} lh={15} c={C.mute}>habitudes</Txt></Ring>
          <Fill><Txt s={18} w={600} c={C.dark}>Bonne journée</Txt><Txt style={{ marginTop: 4 }}>{!n ? 'Choisis les habitudes que tu veux suivre.' : todo.length ? `Encore ${todo.join(' et ')} aujourd’hui.` : done === n ? 'Tout est coché. Repose-toi bien.' : 'Il te reste quelques habitudes à cocher.'}</Txt><Link onPress={() => nav.navigate('Habitudes')} style={{ paddingTop: 10 }}>{n ? 'Voir mes habitudes' : 'Choisir mes habitudes'}</Link></Fill>
        </Card>
        <Grid cols={2} gap={12}>
          <Tile i="scale" t="Poids" v={`${fr(weight(s), 1)} kg`} s={delta(kg, 7, 'kg')} onPress={() => nav.navigate('Poids')}><Spark values={kg.map((x) => x.v)} /></Tile>
          <Tile i="moon" t="Sommeil" v={night ? hm(night) : '–'} s={sl.some(Boolean) ? `moyenne ${hm(avg(sl.filter(Boolean)))}` : 'aucune nuit notée'} onPress={() => nav.navigate('Sommeil')}><View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 5, height: 34 }}>{sl.map((v, i) => <View key={i} style={{ flex: 1, height: (v / mx) * 34, borderRadius: 4, backgroundColor: i === sl.length - 1 ? C.main : C.bar }} />)}</View></Tile>
          <Tile i="drop" t="Hydratation" v={`${frAuto(w * 0.25)} L`} s={`sur ${frAuto(G * 0.25)} L · ${w} verres`} onPress={() => nav.navigate('Hydratation')}><Row gap={3} wrap>{Array.from({ length: G }, (_, i) => <Glass key={i} on={i < w} s={13} />)}</Row></Tile>
          <Tile i="tape" t="Tour de taille" v={tv === null ? '–' : `${frAuto(tv, 1)} cm`} s={delta(taille, 30, 'cm')} onPress={() => nav.navigate('Mensurations')}><Spark values={taille.map((x) => x.v)} /></Tile>
        </Grid>
        <Card style={{ padding: 16 }}><Imc /></Card>
        <Card gap={12} style={{ padding: 16 }}><H2>Comment te sens-tu ?</H2><Row gap={8}>{['Fatigué', 'Moyen', 'Bien', 'Très bien'].map((x) => { const on = s.mood[now] === x; return <Pressable key={x} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => set((y) => ({ mood: { ...y.mood, [now]: x } }))} style={{ flex: 1, height: 46, borderRadius: 14, borderWidth: 2, borderColor: on ? C.main : C.tile, backgroundColor: on ? C.soft : C.white, alignItems: 'center', justifyContent: 'center' }}><Txt lh={18} w={600} c={C.dark} lines={1}>{x}</Txt></Pressable>; })}</Row></Card>
        <Row gap={8} style={{ justifyContent: 'center' }}><Icon n="lock" s={16} c={C.mute} /><Txt s={13} c={C.mute}>Données privées, visibles par toi seul.</Txt></Row>
      </Pad>
    </Screen>
  );
}

type Idea = Pick<Habit, 'id' | 'icon' | 'name' | 'sub'>;
const IDEAS: Idea[] = [
  { id: 'eau', icon: 'drop', name: 'Boire assez d’eau', sub: '' }, { id: 'bouger', icon: 'dumb', name: 'Bouger 30 minutes', sub: 'Cochée aussi par ta séance' }, { id: 'repas', icon: 'fork', name: 'Noter mes repas', sub: '' },
  { id: 'lit', icon: 'moon', name: 'Me coucher à l’heure', sub: 'Chaque soir' }, { id: 'marche', icon: 'sun', name: 'Marche du matin', sub: '20 min' },
];
export function Habitudes() {
  const nav = useNav();
  const { s, set } = useStore();
  const [ask, setAsk] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const now = today();
  const [day, setDay] = useState(now);
  const add = (h: Idea) => set((x) => ({ habits: [...x.habits, { ...h, since: now, done: [] }] }));
  const ideas = IDEAS.filter((x) => !s.habits.some((h) => h.id === x.id));
  const done = s.habits.filter((h) => habitDone(s, h)).length, n = s.habits.length, pc = n ? Math.round((done / n) * 100) : 0;
  const month = Array.from({ length: monthLength(now) }, (_, i) => habitLevel(s, `${now.slice(0, 8)}${String(i + 1).padStart(2, '0')}`)), past = habitLevel(s, day);
  const tint = [[C.soft, C.dark], [C.mid, C.dark], [C.main, C.white]];
  const sub = (h: (typeof s.habits)[number]) => (h.id === 'eau' ? `${s.water[now] ?? 0} verres sur ${s.settings.glasses}` : h.id === 'repas' ? `${mealsLogged(s, now)} repas notés, 3 pour cocher` : h.sub);
  return (
    <Screen tab="u">
      <Nav title="Mes habitudes" right={<IconBtn n="plus" label="Créer une habitude" c={C.main} onPress={() => setAsk(true)} />} />
      <Pad gap={16}>
        <Week sel={day} onSel={setDay} />
        {day === now ? (
          <>
            {n ? <><Row between><Txt s={17} w={600} c={C.dark}>{`${done} sur ${n} aujourd’hui`}</Txt><Txt s={15} w={600} c={C.main}>{`${pc} %`}</Txt></Row><Bar v={pc} c={C.ok} h={8} /></> : null}
            <Col gap={10}>
              {s.habits.map((h) => (
                <Card key={h.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 16 }}>
                  <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}><Icon n={h.icon} s={23} c={C.main} /></View>
                  <Pressable accessibilityHint="Appui long pour supprimer" onLongPress={() => setMenu(h.id)} style={{ flex: 1 }}><Txt s={16} lh={21} w={600} c={C.dark}>{h.name}</Txt><Txt s={13} lh={18} c={C.mute}>{sub(h)}</Txt><Row gap={5} style={{ marginTop: 3 }}><Icon n="flame" s={15} c={C.streak} /><Txt s={13} lh={18} w={500} c={C.streak}>{habitStreak(s, h) ? `${habitStreak(s, h)} ${habitStreak(s, h) > 1 ? 'jours' : 'jour'} de suite` : 'À commencer'}</Txt></Row></Pressable>
                  <Check s={28} on={habitDone(s, h)} label={h.name} onPress={() => (h.id === 'eau' ? nav.navigate('Hydratation') : h.id === 'repas' ? nav.navigate('Journal') : set((x) => toggleHabit(x, h.id)))} />
                </Card>
              ))}
            </Col>
            {ideas.length ? <Col gap={10}><H2>{n ? 'Autres idées' : 'Par quoi commencer ?'}</H2><Row gap={8} wrap>{ideas.map((x) => <Btn key={x.id} small kind="s" icon="plus" s={14} style={{ paddingHorizontal: 14 }} onPress={() => add(x)}>{x.name}</Btn>)}</Row></Col> : null}
          </>
        ) : <Card style={{ padding: 18 }}><Txt s={15}>{day > now ? 'Ce jour n’est pas encore arrivé.' : past === null ? 'Tu ne suivais pas encore d’habitude ce jour-là.' : past === 2 ? 'Toutes tes habitudes ont été tenues ce jour-là.' : past === 1 ? 'Au moins la moitié de tes habitudes ont été tenues ce jour-là.' : 'Moins de la moitié de tes habitudes ont été tenues ce jour-là.'}</Txt></Card>}
        <Card gap={12} style={{ padding: 16 }}>
          <H2>Régularité du mois</H2>
          <Grid cols={7} gap={6}>{month.map((l, i) => { const [b, c] = l === null ? [C.white, C.chevron] : tint[l]; return <View key={i} style={{ height: 36, borderRadius: 10, backgroundColor: b, alignItems: 'center', justifyContent: 'center' }}><Txt s={13} w={500} c={c}>{i + 1}</Txt></View>; })}</Grid>
          <Row gap={14} wrap>{[[C.soft, 'moins de la moitié'], [C.mid, 'la moitié ou plus'], [C.main, 'toutes']].map(([c, t]) => <Row key={t} gap={6}><View style={{ width: 14, height: 14, borderRadius: 4, backgroundColor: c }} /><Txt s={12} c={C.mute}>{t}</Txt></Row>)}</Row>
        </Card>
      </Pad>
      <Ask open={ask} onClose={() => setAsk(false)} title="Créer une habitude" label="Nom de l’habitude" cta="Créer" onOk={(v) => add({ id: uid(), icon: 'heart', name: v, sub: 'Chaque jour' })} />
      <Sheet open={!!menu} onClose={() => setMenu(null)} title="Habitude"><View><Option i={0} red onPress={() => { set((x) => ({ habits: x.habits.filter((h) => h.id !== menu) })); setMenu(null); }}>Supprimer cette habitude</Option></View></Sheet>
    </Screen>
  );
}

const h2 = (v: number) => { const m = Math.round(v * 60); return `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`; };
export function Sommeil() {
  const nav = useNav();
  const { s, set } = useStore();
  const [per, setPer] = useState<'Semaine' | 'Mois' | '6 mois'>('Semaine');
  const now = today(), G = s.settings.sleep, days = lastDays(now, 7), wk = noted(s.sleep, days), night = s.sleep[now];
  const span = lastDays(now, per === 'Mois' ? 28 : 183), v = noted(s.sleep, span);
  const months = [...new Set(span.map((d) => d.slice(0, 7)))].slice(-6);
  const bars = per === 'Semaine' ? { v: days.map((d) => s.sleep[d] ?? 0), l: days.map(dayShort) }
    : per === 'Mois' ? { v: [0, 1, 2, 3].map((k) => avg(noted(s.sleep, span.slice(k * 7, k * 7 + 7)))), l: [0, 1, 2, 3].map((k) => dateShort(span[k * 7])) }
    : { v: months.map((m) => avg(noted(s.sleep, span.filter((d) => d.startsWith(m))))), l: months.map((m) => monthShort(`${m}-01`)) };
  return (
    <Screen tab="u">
      <Nav title="Sommeil" right={<IconBtn n="plus" label="Ajouter une nuit" c={C.main} onPress={() => nav.navigate('AjoutMesure', { type: 'sommeil' })} />} />
      <Pad gap={14}>
        <Seg items={['Semaine', 'Mois', '6 mois'] as const} value={per} onChange={setPer} />
        <Card gap={16} style={{ paddingVertical: 18, paddingHorizontal: 16 }}>
          <Row between style={{ alignItems: 'flex-end' }}><View><Txt c={C.mute}>{per === 'Semaine' ? 'Cette nuit' : 'Moyenne des nuits notées'}</Txt><Txt s={38} lh={44} w={600} ls={-0.03} c={C.dark}>{per === 'Semaine' ? (night ? hm(night) : '–') : v.length ? hm(avg(v)) : '–'}</Txt></View><View><Txt s={13} c={C.mute} style={{ textAlign: 'right' }}>Objectif</Txt><Txt s={16} w={600} c={C.dark} style={{ textAlign: 'right' }}>{`${s.settings.sleep} h`}</Txt></View></Row>
          <Bars values={bars.v} labels={bars.l} limit={G} height={150} max={Math.max(9.2, ...bars.v)} fmt={(x) => (x ? h2(x) : '')} label={per === 'Semaine' ? 'Heures de sommeil des sept dernières nuits' : 'Moyenne des nuits notées'} />
          <Txt s={13} c={C.mute}>{!v.length ? 'Aucune nuit notée. Ajoute la première avec le bouton +.' : per === 'Semaine' ? `Le pointillé marque ton objectif de ${G} h.` : `${v.length} ${v.length > 1 ? 'nuits notées' : 'nuit notée'} sur la période.`}</Txt>
        </Card>
        <Grid cols={2} gap={12}><Tile i="moon" t="Moyenne" v={wk.length ? hm(avg(wk)) : '–'} s="sur 7 jours" onPress={() => nav.navigate('AjoutMesure', { type: 'sommeil' })} /><Tile i="target" t="Objectif tenu" v={`${wk.filter((x) => x >= G).length} sur ${wk.length}`} s="nuits notées sur 7 jours" onPress={() => nav.navigate('AjoutMesure', { type: 'sommeil' })} /></Grid>
        <Card gap={12} style={{ padding: 16 }}><H2>Qualité ressentie</H2><Row gap={8}>{[1, 2, 3, 4, 5].map((i) => { const on = s.sleepQuality[now] === i; return <Pressable key={i} accessibilityRole="button" accessibilityLabel={`Note ${i} sur 5`} accessibilityState={{ selected: on }} onPress={() => set((x) => ({ sleepQuality: { ...x.sleepQuality, [now]: i } }))} style={{ flex: 1, height: 46, borderRadius: 14, backgroundColor: on ? C.main : C.soft, alignItems: 'center', justifyContent: 'center' }}><Txt s={16} w={600} c={on ? C.white : C.dark}>{i}</Txt></Pressable>; })}</Row><Txt s={13} c={C.mute}>1 : très mauvaise, 5 : très bonne</Txt></Card>
        <Txt s={13} c={C.mute}>Tu saisis tes nuits toi-même. Aucune montre n’est nécessaire.</Txt>
      </Pad>
    </Screen>
  );
}

export function Hydratation() {
  const nav = useNav();
  const { s, set } = useStore();
  const days = lastDays(today(), 7), litres = days.map((d) => (s.water[d] ?? 0) * 0.25), n = s.water[today()] ?? 0, G = s.settings.glasses, big = { height: 50, borderRadius: 25 };
  return (
    <Screen tab="u">
      <Nav title="Hydratation" right={<IconBtn n="gear" label="Régler l’objectif" c={C.main} onPress={() => nav.navigate('Reglages')} />} />
      <Pad gap={14}>
        <View style={{ alignItems: 'center', gap: 4, paddingVertical: 26, paddingHorizontal: 20, borderRadius: 16, backgroundColor: C.dark }}><Txt s={48} lh={54} w={600} ls={-0.03} c={C.white}>{`${frAuto(n * 0.25)} L`}</Txt><Txt s={15} c={C.onDark}>{`sur un objectif de ${frAuto(G * 0.25)} L`}</Txt><View style={{ alignSelf: 'stretch', marginTop: 16 }}><Bar v={(n / G) * 100} c={C.white} bg={C.darkSoft} h={10} /></View></View>
        <Card gap={18} style={{ padding: 18 }}>
          <Row between><Txt s={17} w={600} c={C.dark}>{`${n} ${n > 1 ? 'verres' : 'verre'} sur ${G}`}</Txt><Txt s={13} c={C.mute}>1 verre = 250 ml</Txt></Row>
          <Grid cols={4} gap={16}>{Array.from({ length: Math.max(G, n) }, (_, i) => <Pressable key={i} accessibilityRole="button" accessibilityLabel={`Verre ${i + 1}, ${i < n ? 'bu' : 'à boire'}`} onPress={() => set((x) => setWater(x, i < n ? i : i + 1))} style={{ alignItems: 'center' }}><Glass on={i < n} s={42} /></Pressable>)}</Grid>
          <Row gap={10}><Btn kind="s" style={[big, { flex: 1 }]} onPress={() => set((x) => setWater(x, n - 1))}>Retirer</Btn><Btn style={[big, { flex: 2 }]} onPress={() => set((x) => setWater(x, n + 1))}>Ajouter un verre</Btn></Row>
        </Card>
        <Card gap={14} style={{ padding: 16 }}><H2>7 derniers jours</H2><Bars values={litres} labels={days.map(dayShort)} limit={G * 0.25} height={110} max={Math.max(2.6, ...litres.map((x) => x * 1.06), G * 0.25 * 1.06)} fmt={(v) => (v ? fr(v, 2) : '')} label="Litres bus par jour" /><Txt s={13} c={C.mute}>En litres. Le pointillé marque ton objectif.</Txt></Card>
      </Pad>
    </Screen>
  );
}

export function Mensurations() {
  const nav = useNav();
  const { s } = useStore();
  const rows = [{ id: 'poids', icon: 'scale' as IconName, name: 'Poids', u: 'kg', p: s.weights }, ...s.measures.map((m) => ({ id: m.id as string, icon: 'tape' as IconName, name: m.name, u: 'cm', p: m.points }))];
  const goals = [{ name: 'Poids', p: s.weights, target: s.user.target, u: 'kg' }, ...s.measures.flatMap((m) => (m.target && m.points.length ? [{ name: m.name, p: m.points, target: m.target, u: 'cm' }] : []))]
    .map((g) => ({ ...g, start: g.p[0]?.v ?? g.target, now: lastV(g.p) ?? g.target }));
  return (
    <Screen tab="u">
      <Nav title="Mensurations" right={<IconBtn n="plus" label="Ajouter une mesure" c={C.main} onPress={() => nav.navigate('AjoutMesure', { type: 'taille' })} />} />
      <Pad gap={14}>
        <Txt c={C.mute}>Chaque dernière mesure est comparée à celle d’il y a un mois, ou à la première.</Txt>
        <Col gap={10}>{rows.map((r) => { const v = lastV(r.p), c = change(r.p, 30), t = v === null ? 'à mesurer' : `${fr(v, 1)} ${r.u}`; return (
          <Card key={r.id} onPress={() => nav.navigate('Poids', { id: r.id })} label={`${r.name} : ${t}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14 }}>
            <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}><Icon n={r.icon} c={C.main} /></View>
            <Fill><Txt lh={18} c={C.mute}>{r.name}</Txt><Txt s={v === null ? 15 : 19} lh={25} w={600} c={v === null ? C.mute : C.dark}>{t}</Txt></Fill><Spark values={r.p.map((x) => x.v)} w={84} h={32} />
            <Txt s={13} w={500} c={C.mute} style={{ width: 58, textAlign: 'right' }}>{c ? `${signed(c.d)}${signed(c.d) === 'stable' ? '' : ` ${r.u}`}` : ''}</Txt>
          </Card>
        ); })}</Col>
        <Card gap={18} style={{ padding: 16 }}><H2>Mes objectifs</H2>{goals.map((g) => { const pc = Math.abs(g.target - g.start) < 0.05 ? 100 : Math.max(0, Math.min(100, Math.round(((g.now - g.start) / (g.target - g.start)) * 100))); return <Col key={g.name} gap={7}><Row between><Txt s={15} w={600}>{g.name}</Txt><Txt c={C.mute}>{`${frAuto(g.now, 1)} ${g.u} → ${frAuto(g.target, 1)} ${g.u}`}</Txt></Row><Bar v={pc} h={8} /><Txt s={13} c={C.mute}>{`${pc} % du chemin, départ à ${frAuto(g.start, 1)} ${g.u}`}</Txt></Col>; })}</Card>
      </Pad>
    </Screen>
  );
}

/** Quatre dates au plus sous une courbe */
const spread = (l: string[]) => { const k = Math.ceil(l.length / 4); return l.map((x, i) => (i % k === 0 ? x : '')); };
/** Mesures des n derniers jours ; au moins la dernière */
const since = (p: Point[], n: number) => { const l = p.filter((x) => x.date >= addDays(today(), -n)); return l.length ? l : p.slice(-1); };
export function Poids() {
  const nav = useNav();
  const id = useParams<'Poids'>()?.id ?? 'poids';
  const { s, set } = useStore();
  const [per, setPer] = useState<'Semaine' | '2 mois' | 'Année'>('2 mois');
  const [ask, setAsk] = useState(false);
  const m = s.measures.find((x) => x.id === id), un = m ? 'cm' : 'kg';
  const all = m ? m.points : s.weights, pts = since(all, per === 'Semaine' ? 7 : per === '2 mois' ? 61 : 365), last = all[all.length - 1] as Point | undefined, target = m ? m.target : s.user.target;
  const d = last ? last.v - pts[0].v : 0, gap = target === undefined || !last ? null : Math.abs(last.v - target);
  const f = (v: number) => `${m ? frAuto(v, 1) : fr(v, 1)} ${un}`;
  return (
    <Screen tab="u">
      <Nav title={m ? m.name : 'Poids'} right={<IconBtn n="edit" label="Modifier l’objectif" c={C.main} onPress={() => setAsk(true)} />} />
      <Pad gap={14}>
        <Seg items={['Semaine', '2 mois', 'Année'] as const} value={per} onChange={setPer} />
        {last ? (
          <Card gap={16} style={{ paddingVertical: 18, paddingHorizontal: 16 }}>
            <Row between style={{ alignItems: 'flex-end' }}><View><Txt c={C.mute}>{last.date === today() ? 'Aujourd’hui' : `Le ${dateLabel(last.date)}`}</Txt><Txt s={38} lh={44} w={600} ls={-0.03} c={C.dark}>{fr(last.v, 1)} <Txt s={18} lh={44} w={500} c={C.mute}>{un}</Txt></Txt></View>{pts.length > 1 ? <View><Txt s={17} w={600} c={C.dark} style={{ textAlign: 'right' }}>{`${signed(d)}${signed(d) === 'stable' ? '' : ` ${un}`}`}</Txt><Txt s={13} c={C.mute}>{`depuis le ${dateLabel(pts[0].date)}`}</Txt></View> : null}</Row>
            {pts.length > 1 ? <Curve values={pts.map((x) => x.v)} labels={spread(pts.map((x) => dateShort(x.date)))} unit={un} label={`${m ? m.name : 'Poids'}, de ${fr(pts[0].v, 1)} à ${fr(last.v, 1)} ${un}`} /> : <Txt c={C.mute}>La courbe apparaîtra à partir de deux mesures sur la période.</Txt>}
          </Card>
        ) : <Card style={{ padding: 18 }}><Txt s={15}>Aucune mesure pour l’instant. Ajoute la première.</Txt></Card>}
        <Stats items={[[all.length ? f(all[0].v) : '–', 'départ'], [target === undefined ? 'à définir' : `${frAuto(target, 1)} ${un}`, 'objectif'], [gap === null ? '–' : gap < 0.05 ? 'atteint' : f(gap), gap === null || gap < 0.05 ? 'écart' : m ? 'restants' : weight(s) > (target ?? 0) ? 'à perdre' : 'à prendre']]} />
        {all.length ? <Card style={{ paddingTop: 16, paddingHorizontal: 16, paddingBottom: 6 }}><H2>Historique</H2>{[...all].reverse().slice(0, 10).map((x, i) => { const q = all[all.length - 2 - i]; return <Row key={x.date} between gap={12} style={[{ paddingVertical: 13 }, line(i)]}><Fill><Txt s={15}>{dateLabel(x.date)}</Txt>{x.note ? <Txt s={13} c={C.mute}>{x.note}</Txt> : null}</Fill><Row gap={14}><Txt w={500} c={C.mute}>{q ? signed(x.v - q.v) : ''}</Txt><Txt s={15} w={600} c={C.dark} style={{ width: 72, textAlign: 'right' }}>{f(x.v)}</Txt></Row></Row>; })}</Card> : null}
        <Btn icon="plus" onPress={() => nav.navigate('AjoutMesure', { type: id })}>Ajouter une mesure</Btn>
      </Pad>
      <Ask open={ask} onClose={() => setAsk(false)} title="Objectif" label={`Valeur visée en ${un}`} numeric initial={target === undefined ? '' : String(target).replace('.', ',')} check={(v) => (m ? between(15, 250)(v) : targetError(s.user.goal, weight(s), num(v), s.user.height))} onOk={(v) => set((x) => (m ? { measures: x.measures.map((y) => (y.id === id ? { ...y, target: num(v) } : y)) } : { user: { ...x.user, target: num(v) } }))} />
    </Screen>
  );
}

// ---------- Ajouter une mesure ----------
type Kind = { id: string; chip: string; unit: string; step: number; min: number; max: number; back: keyof Routes };
const KINDS: Kind[] = [
  { id: 'poids', chip: 'Poids', unit: 'kg', step: 0.1, min: 35, max: 200, back: 'Poids' }, { id: 'taille', chip: 'Taille', unit: 'cm', step: 0.5, min: 40, max: 180, back: 'Mensurations' }, { id: 'sommeil', chip: 'Sommeil', unit: '', step: 1 / 12, min: 0, max: 16, back: 'Sommeil' },
  { id: 'bras', chip: 'Bras', unit: 'cm', step: 0.5, min: 15, max: 70, back: 'Mensurations' }, { id: 'poitrine', chip: 'Poitrine', unit: 'cm', step: 0.5, min: 50, max: 180, back: 'Mensurations' }, { id: 'hanches', chip: 'Hanches', unit: 'cm', step: 0.5, min: 50, max: 180, back: 'Mensurations' }, { id: 'cuisse', chip: 'Cuisse', unit: 'cm', step: 0.5, min: 25, max: 110, back: 'Mensurations' },
];
const PX = 12;
/** Réglette : une graduation = un pas. Le repère central donne la valeur. */
function Ruler({ value, onChange, k }: { value: number; onChange: (v: number) => void; k: Kind }) {
  const [w, setW] = useState(0);
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const mid = useMemo(() => Math.round(value / k.step), [k.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const lo = Math.max(Math.round(k.min / k.step), mid - 200), hi = Math.min(Math.round(k.max / k.step), mid + 200);
  const n = hi - lo, W = n * PX + 60;
  const major = k.id === 'sommeil' ? 6 : k.id === 'poids' ? 5 : 2;
  const { small, large, marks } = useMemo(() => {
    let small = '', large = ''; const marks: { x: number; t: string }[] = [];
    for (let i = 0; i <= n; i++) { const x = 30 + i * PX; if ((lo + i) % major === 0) { large += `M${x} 0V34`; marks.push({ x, t: k.id === 'sommeil' ? h2((lo + i) * k.step) : k.id === 'poids' ? fr((lo + i) * k.step, 1) : fr((lo + i) * k.step) }); } else small += `M${x} 12V34`; }
    return { small, large, marks: major === 2 ? marks.filter((_, i) => i % 2 === 0) : marks };
  }, [k.id, lo, n]); // eslint-disable-line react-hooks/exhaustive-deps
  const layout = (e: LayoutChangeEvent) => { const x = e.nativeEvent.layout.width; if (x !== w) { setW(x); setTimeout(() => ref.current?.scrollTo({ x: (mid - lo) * PX, animated: false }), 30); } };
  const scrolled = useRef(false);
  return (
    <View style={{ alignSelf: 'stretch' }} onLayout={layout}>
      {w ? (
        <ScrollView ref={ref} key={k.id} horizontal showsHorizontalScrollIndicator={false} snapToInterval={PX} decelerationRate="fast" contentOffset={{ x: (mid - lo) * PX, y: 0 }} scrollEventThrottle={32}
          onScrollBeginDrag={() => { scrolled.current = true; }} onScroll={(e) => { const i = Math.round(e.nativeEvent.contentOffset.x / PX); const v = (lo + Math.max(0, Math.min(n, i))) * k.step; if (Math.abs(v - value) > k.step / 2) onChange(v); }}
          contentContainerStyle={{ paddingHorizontal: w / 2 - 30 }}>
          <Svg width={W} height={58}><Path d={small || 'M0 0'} stroke="#B3BAA8" strokeWidth={1.5} strokeLinecap="round" /><Path d={large || 'M0 0'} stroke={C.dark} strokeWidth={2} strokeLinecap="round" />{marks.map((m) => <SText key={m.x} x={m.x} y={54} textAnchor="middle" fontSize={13} fontFamily={FONT[400]} fill={C.mute}>{m.t}</SText>)}</Svg>
        </ScrollView>
      ) : <View style={{ height: 58 }} />}
      <View pointerEvents="none" style={{ position: 'absolute', left: '50%', marginLeft: -2.5, top: -6, width: 5, height: 46, borderRadius: 3, backgroundColor: C.main }} />
    </View>
  );
}
export function AjoutMesure() {
  const nav = useNav();
  const { s, set } = useStore();
  const [id, setId] = useState(useParams<'AjoutMesure'>()?.type ?? 'poids');
  const k = KINDS.find((x) => x.id === id) ?? KINDS[0];
  const now = today(), START: Record<string, number> = { sommeil: 8, taille: 80, bras: 30, poitrine: 95, hanches: 95, cuisse: 55 };
  const pointsOf = (x: string): Point[] => (x === 'poids' ? s.weights : x === 'sommeil' ? Object.keys(s.sleep).sort().map((date) => ({ date, v: s.sleep[date] })) : s.measures.find((m) => m.id === x)?.points ?? []);
  const last = (x: string) => lastV(pointsOf(x)) ?? START[x] ?? 70;
  const [v, setV] = useState(last(k.id));
  const [note, setNote] = useState('');
  const [ask, setAsk] = useState(false);
  const before = pointsOf(k.id).slice(-1)[0] as Point | undefined;
  const save = () => {
    const point: Point = { date: now, v: Math.round(v * 10) / 10, ...(note.trim() ? { note: note.trim() } : {}) };
    set((x) => (k.id === 'poids' ? { weights: addPoint(x.weights, point) } : k.id === 'sommeil' ? { sleep: { ...x.sleep, [now]: v } } : { measures: x.measures.map((y) => (y.id === (k.id as MeasureId) ? { ...y, points: addPoint(y.points, point) } : y)) }));
    nav.goBack();
  };
  const step = (d: number) => { setV(Math.min(k.max, Math.max(k.min, Math.round(v / k.step + d) * k.step))); };
  return (
    <Screen bg={C.white} top={C.dark} light foot={<Btn onPress={save}>Enregistrer</Btn>}>
      <View style={{ backgroundColor: C.dark, paddingTop: 12 }}><View style={{ width: 44, height: 5, borderRadius: 3, backgroundColor: '#7F9885', alignSelf: 'center', marginBottom: 12 }} /><View style={{ height: 28, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: C.white }} /></View>
      <Row between style={{ marginTop: -10, paddingLeft: 20, paddingRight: 10, paddingBottom: 12 }}><H1>Nouvelle mesure</H1><IconBtn n="x" label="Fermer" onPress={() => nav.goBack()} /></Row>
      <Pad t={0}>
        <Chips>{KINDS.map((x) => <Chip key={x.id} on={x.id === k.id} onPress={() => { setId(x.id); setV(last(x.id)); }}>{x.chip}</Chip>)}</Chips>
        <View accessibilityRole="adjustable" accessibilityLabel={k.chip} accessibilityValue={{ text: k.id === 'sommeil' ? hm(v) : `${fr(v, 1)} ${k.unit}` }} accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={(e) => step(e.nativeEvent.actionName === 'increment' ? 1 : -1)} style={{ alignItems: 'center', gap: 18, paddingTop: 28, paddingBottom: 20, borderRadius: 16, backgroundColor: C.soft, overflow: 'hidden' }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Écrire la valeur" onPress={() => k.id !== 'sommeil' && setAsk(true)} style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}><Txt s={60} lh={64} w={600} ls={-0.035} c={C.dark}>{k.id === 'sommeil' ? hm(v) : fr(v, 1)}</Txt>{k.unit ? <Txt s={22} w={500} c={C.mute}>{k.unit}</Txt> : null}</Pressable>
          <Ruler value={v} onChange={setV} k={k} /><Txt s={13} c={C.mute}>Fais glisser la réglette</Txt>
        </View>
        <Field label="Date" value={`${dayName(now)} ${dateLabel(now)}`} editable={false} />
        {k.id === 'sommeil' ? null : <Field label="Note (facultatif)" placeholder="À jeun, au réveil" value={note} onChangeText={setNote} />}
        <Row gap={10}><Icon n="lock" s={18} c={C.mute} /><Txt s={13} c={C.mute} style={{ flex: 1 }}>{`Mesure privée. ${before ? `Dernière valeur : ${k.id === 'sommeil' ? hm(before.v) : `${fr(before.v, 1)} ${k.unit}`} le ${dateLabel(before.date)}.` : 'Ce sera ta première valeur.'}`}</Txt></Row>
      </Pad>
      <Ask open={ask} onClose={() => setAsk(false)} title={k.chip} label={`Valeur en ${k.unit}`} numeric initial={frAuto(v, 1)} check={between(k.min, k.max)} onOk={(x) => { setId(''); setV(num(x)); setTimeout(() => setId(k.id), 0); }} />
    </Screen>
  );
}

const METRICS = ['Poids', 'Mensurations', 'Séances', 'Calories', 'Budget'] as const;
export function Statistiques() {
  const { s } = useStore();
  const [per, setPer] = useState<'Semaine' | 'Mois' | 'Année'>('Mois');
  const [m, setM] = useState<(typeof METRICS)[number]>('Poids');
  const [bilan, setBilan] = useState(false);
  const now = today(), week = weekOf(now), n = per === 'Semaine' ? 7 : per === 'Mois' ? 31 : 365, st = s.settings;
  const kg = since(s.weights, n), d = kg.length ? weight(s) - kg[0].v : 0, gap = weight(s) - s.user.target, ta = s.measures[0].points, tv = since(ta, n), tNow = lastV(ta), td = tNow === null ? 0 : tNow - tv[0].v;
  const kcal = week.slice(0, dow(now) + 1).map((x) => eaten(s, x)), all = week.map((x) => itemsTotals(dayItems(s, x))), full = all.filter((t) => t.kcal > 0), logged = kcal.filter((t) => t.kcal > 0), mean = avg(logged.map((t) => t.kcal));
  const done = sessionsDone(s), weeks = sessionsByWeek(s, 5), spent = kcal.reduce((a, t) => a + t.price, 0), best = bestLoad(s), water = noted(s.water, lastDays(now, 7)), nights = noted(s.sleep, lastDays(now, 7));
  const late = week.filter((x) => x <= now && s.training[x]), lateDone = late.filter((x) => s.training[x]?.done).length;
  const head = (a: string, b: string) => <View><Txt s={20} w={600} ls={-0.015} c={C.dark}>{a}</Txt><Txt c={C.mute}>{b}</Txt></View>;
  const wait = <Txt c={C.mute}>La courbe apparaîtra à partir de deux mesures sur la période.</Txt>;
  const cards = {
    Poids: <>{head(kg.length > 1 ? `${signed(d)}${signed(d) === 'stable' ? '' : ' kg'} depuis le ${dateLabel(kg[0].date)}` : `${fr(weight(s), 1)} kg`, Math.abs(gap) < 0.05 ? 'Objectif atteint' : `${fr(Math.abs(gap), 1)} kg d’écart avec ton objectif de ${frAuto(s.user.target, 1)} kg`)}{kg.length > 1 ? <Curve values={kg.map((x) => x.v)} labels={spread(kg.map((x) => dateShort(x.date)))} unit="kg" label={`Poids en kg, de ${fr(kg[0].v, 1)} à ${fr(weight(s), 1)}`} /> : wait}</>,
    Mensurations: <>{head(tNow === null ? 'Tour de taille à mesurer' : `${frAuto(tNow, 1)} cm de tour de taille`, tv.length > 1 ? `${signed(td)}${signed(td) === 'stable' ? '' : ' cm'} depuis le ${dateLabel(tv[0].date)}` : 'Ajoute tes mesures dans Santé')}{tv.length > 1 ? <Curve values={tv.map((x) => x.v)} labels={spread(tv.map((x) => dateShort(x.date)))} unit="cm" label="Tour de taille en cm" /> : wait}</>,
    Séances: <>{head(`${done} ${done > 1 ? 'séances terminées' : 'séance terminée'}`, 'cinq dernières semaines, à partir du lundi')}<Bars values={weeks.map((x) => x.n)} labels={weeks.map((x) => dateShort(x.from))} height={120} max={Math.max(6, ...weeks.map((x) => x.n))} fmt={(v) => (v ? fr(v) : '')} label="Séances terminées par semaine" /></>,
    Calories: <>{head(`${fr(avg(full.map((t) => t.kcal)))} kcal par jour`, 'moyenne des repas notés et prévus')}<Bars values={all.map((t) => t.kcal)} labels={[...DAY_SHORT]} limit={st.kcal} sel={dow(now)} height={120} fmt={(v) => (v ? fr(v) : '')} label="Calories par jour" /></>,
    Budget: <>{head(`${dh(all.reduce((a, t) => a + t.price, 0), 0)} cette semaine`, `sur ${dh(st.budget * 7)}, estimé`)}<Bars values={all.map((t) => t.price)} labels={[...DAY_SHORT]} limit={st.budget} sel={dow(now)} warn height={120} fmt={(v) => (v ? fr(v) : '')} label="Dépenses par jour" /></>,
  };
  const share = () => Share.share({ message: `Mes statistiques FitTrack\nPoids : ${fr(weight(s), 1)} kg\nSéances terminées : ${done}${tNow === null ? '' : `\nTour de taille : ${frAuto(tNow, 1)} cm`}` }).catch(() => undefined);
  return (
    <Screen tab="s" top={C.dark} light>
      <Dark b={24}><DarkHead sub={`Semaine du ${rangeLabel(week[0], week[6])}`} title="Statistiques"><DarkBtn n="share" label="Exporter mes statistiques" onPress={share} /></DarkHead><View style={{ marginTop: 18 }}><Seg dark items={['Semaine', 'Mois', 'Année'] as const} value={per} onChange={setPer} /></View></Dark>
      <Pad gap={14} t={18}>
        <Chips>{METRICS.map((x) => <Chip key={x} on={x === m} onPress={() => setM(x)}>{x}</Chip>)}</Chips>
        <Card gap={14} style={{ padding: 16 }}>{cards[m]}</Card>
        <Card gap={14} style={{ padding: 16 }}><H2>Calories de la semaine</H2><Bars values={all.map((_, i) => kcal[i]?.kcal ?? 0)} labels={[...DAY_SHORT]} sel={dow(now)} limit={st.kcal} height={96} fmt={(v) => (v ? fr(v) : '')} label={`Calories notées par jour, objectif ${fr(st.kcal)}`} /><Txt s={13} c={C.mute}>{logged.length ? `Moyenne des jours notés : ${fr(mean)} kcal. Objectif : ${fr(st.kcal)} (pointillé).` : 'Aucun repas noté cette semaine.'}</Txt></Card>
        <Card style={{ paddingTop: 16, paddingHorizontal: 16, paddingBottom: 6 }}><H2>En bref</H2>{[['Séances terminées', String(done), 'depuis ton inscription'], ['Charge la plus lourde', best ? `${frAuto(best.kg)} kg` : '–', best ? best.name : 'note tes charges en séance'], ['Tour de taille', tNow === null ? '–' : `${frAuto(tNow, 1)} cm`, delta(ta, 30, 'cm')], ['Dépenses estimées', dh(spent), 'repas notés cette semaine']].map(([a, b, c], i) => <Row key={a} between gap={12} style={[{ paddingVertical: 12 }, line(i)]}><Txt s={15}>{a}</Txt><View><Txt s={15} w={600} c={C.dark} style={{ textAlign: 'right' }}>{b}</Txt><Txt s={13} c={C.mute} style={{ textAlign: 'right' }}>{c}</Txt></View></Row>)}</Card>
        <Btn kind="s" onPress={() => setBilan(true)}>Bilan de la semaine</Btn>
      </Pad>
      <Sheet open={bilan} onClose={() => setBilan(false)} title={week[0] === now ? `Bilan du ${dateLabel(now)}` : `Bilan du ${rangeLabel(week[0], now)}`}>
        <View>{[['Séances faites', `${lateDone} sur ${late.length}`], ['Calories, moyenne des jours notés', logged.length ? `${fr(mean)} kcal` : '–'], ['Eau, moyenne sur 7 jours', water.length ? `${fr(avg(water) * 0.25, 2)} L` : '–'], ['Sommeil, moyenne sur 7 nuits', nights.length ? hm(avg(nights)) : '–'], ['Dépenses estimées', dh(spent, 1)]].map(([a, b], i) => <Row key={a} between gap={12} style={[{ paddingVertical: 13 }, line(i)]}><Txt s={15}>{a}</Txt><Txt s={15} w={600} c={C.dark}>{b}</Txt></Row>)}</View>
        <Txt s={13} c={C.mute}>Repères généraux calculés avec tes saisies. Ce n’est pas un avis médical.</Txt>
      </Sheet>
    </Screen>
  );
}
