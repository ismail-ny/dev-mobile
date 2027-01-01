import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { DAYS, FIRST_DATE, TODAY } from '../data/demo';
import { workout } from '../data/exercises';
import { food } from '../data/foods';
import { MEALS, recipe, type MealIndex } from '../data/recipes';
import type { IconName } from '../icons';
import { dh, fr, frAuto, hm, itemsTotals, type Item } from '../lib/calc';
import { useNav, type RouteName } from '../nav';
import { eaten, entries, firstName, habitDone, itemPlanName, useStore } from '../store';
import { C } from '../theme';
import { Avatar, Bar, Btn, Card, Check, Col, Cut, Dark, DarkBtn, Fill, H2, Icon, line, Pad, Photo, Ring, Row, Screen, Sheet, Tag, Txt } from '../ui';
import { ExerciseStrip } from './entrainement';

export const recipeThumb = (it: Item) => (it.kind === 'food' ? food(it.ref).img : recipe(it.ref).cut ?? recipe(it.ref).photo);
const Macro = ({ t, v, o, c }: { t: string; v: number; o: number; c: string }) => (
  <Col gap={5}><Row between><Txt s={13} w={500}>{t}</Txt><Txt s={13} c={C.mute}>{`${fr(v)} / ${o} g`}</Txt></Row><Bar v={(v / o) * 100} c={c} h={5} /></Col>
);
function Quick({ v, l, t, i, to }: { v: number; l: string; t: string; i: IconName; to: RouteName }) {
  const nav = useNav();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${l} : ${t}`} onPress={() => nav.navigate(to as 'Budget')} style={{ flex: 1, alignItems: 'center', gap: 7 }}>
      <Ring v={v} s={62} sw={6} label={`${l} : ${t}`}><Icon n={i} s={20} c={C.main} /></Ring>
      <View><Txt s={13} lh={17} w={600} center>{t}</Txt><Txt s={12} lh={16} c={C.mute} center>{l}</Txt></View>
    </Pressable>
  );
}
const MEAL_NAME: Record<string, string> = { yaourt: 'Yaourt, myrtilles' };

export function Accueil() {
  const nav = useNav();
  const { s, set } = useStore();
  const [notif, setNotif] = React.useState(false);
  const [add, setAdd] = React.useState(false);
  const t = eaten(s), st = s.settings, left = st.kcal - t.kcal;
  const water = s.water[6], sleep = s.sleep[s.sleep.length - 1];
  const trainings = s.training.filter(Boolean), done = trainings.filter((x) => x?.done).length;
  const today = s.training[TODAY], w = today ? workout(today.workout) : null;
  const habits = ['eau', 'lit', 'repas'].map((id) => s.habits.find((h) => h.id === id)).filter((h) => !!h);
  const notes = [
    water < st.glasses ? `Il te reste ${st.glasses - water} ${st.glasses - water > 1 ? 'verres' : 'verre'} d’eau à boire aujourd’hui.` : null,
    today && !today.done && w ? `${w.name} : ta séance est prévue à ${today.time}.` : null,
    s.people.some((p) => p.state === 'request') ? 'Tu as une demande d’ami en attente.' : null,
  ].filter((x) => !!x);
  const go = (to: 'AjouterRepas' | 'AjoutMesure' | 'Seance') => { setAdd(false); nav.navigate(to as 'Seance'); };
  return (
    <Screen tab="a" top={C.dark} light fab="Ajouter un repas, une mesure ou une séance" onFab={() => setAdd(true)}>
      <Dark b={86}>
        <Row gap={12}>
          <Pressable accessibilityRole="button" accessibilityLabel="Mon profil" onPress={() => nav.navigate('Profil')}><Avatar n="hero" name={s.user.name} s={46} border={C.white} /></Pressable>
          <Fill><Txt s={13} lh={18} c={C.onDark}>{`${DAYS[TODAY]} ${FIRST_DATE + TODAY} décembre`}</Txt><Txt role="header" s={20} lh={26} w={600} ls={-0.015} c={C.white} lines={1}>{`Bonjour ${firstName(s)}`}</Txt></Fill>
          <DarkBtn n="bell" label="Notifications" onPress={() => setNotif(true)} />
        </Row>
      </Dark>
      <Pad gap={22} t={0} b={96}>
        <Card onPress={() => nav.navigate('Journal')} label="Ouvrir le journal" style={{ padding: 18, marginTop: -66, flexDirection: 'row', alignItems: 'center', gap: 20 }}>
          <Ring v={(t.kcal / st.kcal) * 100} s={128} sw={12} label={`${fr(t.kcal)} kcal sur ${fr(st.kcal)}`}><Txt s={27} lh={31} w={600} ls={-0.025} c={C.dark}>{fr(Math.abs(left))}</Txt><Txt s={11} lh={15} c={C.mute}>{left >= 0 ? 'kcal restantes' : 'kcal en plus'}</Txt></Ring>
          <Fill style={{ gap: 11 }}><Macro t="Protéines" v={t.prot} o={st.prot} c={C.main} /><Macro t="Glucides" v={t.carb} o={st.carb} c={C.saffron} /><Macro t="Lipides" v={t.fat} o={st.fat} c={C.brick} /></Fill>
        </Card>
        <Card style={{ flexDirection: 'row', paddingVertical: 16, paddingHorizontal: 8 }}>
          <Quick v={(water / st.glasses) * 100} l="Eau" t={`${frAuto(water * 0.25)} L`} i="drop" to="Hydratation" />
          <Quick v={(sleep / st.sleep) * 100} l="Sommeil" t={hm(sleep)} i="moon" to="Sommeil" />
          <Quick v={trainings.length ? (done / trainings.length) * 100 : 0} l="Séances" t={`${done} sur ${trainings.length}`} i="dumb" to="Programme" />
          <Quick v={(t.price / st.budget) * 100} l="Budget" t={dh(t.price, 1)} i="cart" to="Budget" />
        </Card>
        <Col gap={10}>
          <H2 action="Journal" onPress={() => nav.navigate('Journal')}>Mes repas du jour</H2>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 3, gap: 12 }}>
            {([3, 2, 1, 0] as MealIndex[]).map((m) => {
              const e = entries(s, TODAY, m), on = e.length > 0, items = on ? e : s.plan[TODAY][m];
              if (!items.length) return null;
              const img = recipeThumb(items[0]);
              return (
                <Card key={m} onPress={() => nav.navigate('Journal')} label={`${MEALS[m]}, ${on ? 'noté' : 'prévu'}`} gap={8} style={{ width: 158, padding: 12 }}>
                  {img && !img.startsWith('c_') ? <Photo n={img} h={104} r={12} pos={['50%', '45%']} /> : <View style={{ height: 104, borderRadius: 12, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}>{img ? <Cut n={img} w={124} h={92} /> : null}</View>}
                  <View><Txt s={13} lh={18} c={C.mute}>{on ? MEALS[m] : `${MEALS[m]} · prévu`}</Txt><Txt s={15} lh={20} w={600} c={C.dark} style={{ minHeight: 40 }} lines={2}>{MEAL_NAME[items[0].ref] ?? (m === 1 || m === 0 ? items.map(itemPlanName).join(', ') : itemPlanName(items[0]))}</Txt></View>
                  <Row between><Txt s={13} w={500}>{`${fr(itemsTotals(items).kcal)} kcal`}</Txt><View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: on ? C.ok : C.soft, alignItems: 'center', justifyContent: 'center' }}><Icon n={on ? 'check' : 'clock'} s={14} c={on ? C.white : C.main} w={on ? 2.6 : 2} /></View></Row>
                </Card>
              );
            })}
          </ScrollView>
        </Col>
        <Col gap={10}>
          <H2 action="Programme" onPress={() => nav.navigate('Programme')}>Séance du jour</H2>
          {w && today ? (
            <Card>
              <View style={{ borderTopLeftRadius: 16, borderTopRightRadius: 16, overflow: 'hidden' }}>
                <Photo n="squat" h={250} pos={['50%', '14%']} />
                <Row gap={6} style={{ position: 'absolute', left: 14, top: 14 }}><Tag icon="clock" bg={C.white}>{`${w.minutes} min`}</Tag><Tag icon="dumb" bg={C.white}>{`${w.lines.length} ${w.lines.length > 1 ? 'exercices' : 'exercice'}`}</Tag></Row>
              </View>
              <Row between gap={12} style={{ paddingTop: 14, paddingHorizontal: 16, paddingBottom: 16 }}>
                <View style={{ flexShrink: 1 }}><Txt s={18} w={600} c={C.dark}>{w.name}</Txt><Txt c={C.mute}>{today.done ? 'Terminée' : `Aujourd’hui à ${today.time}`}</Txt></View>
                {today.done ? <Icon n="check" s={28} c={C.ok} w={2.6} /> : <Btn s={15} onPress={() => nav.navigate('Seance')} style={{ minHeight: 46, paddingHorizontal: 22 }}>Démarrer</Btn>}
              </Row>
            </Card>
          ) : <Card style={{ padding: 16 }}><Txt s={15}>Jour de repos. Profite pour récupérer.</Txt></Card>}
        </Col>
        <ExerciseStrip first={w?.lines.flatMap((l) => (l.id ? [l.id] : []))} />
        <Pressable accessibilityRole="button" onPress={() => nav.navigate('ComposerBase')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, backgroundColor: C.soft, paddingVertical: 14, paddingRight: 8, paddingLeft: 18, overflow: 'hidden' }}>
          <Fill><Txt s={17} w={600} c={C.dark}>Compose ton repas</Txt><Txt style={{ marginTop: 2 }}>Choisis tes ingrédients, les calories et le prix se calculent.</Txt><Row gap={4} style={{ marginTop: 8 }}><Txt w={600} c={C.main}>Commencer</Txt><Icon n="next" s={16} c={C.main} /></Row></Fill>
          <Cut n="c_salade" w={124} h={124} style={{ marginRight: -30 }} />
        </Pressable>
        <Col gap={10}>
          <H2 action="Tout voir" onPress={() => nav.navigate('Habitudes')}>Mes habitudes</H2>
          <Card style={{ paddingVertical: 4, paddingHorizontal: 16 }}>
            {habits.map((h, i) => (
              <Row key={h.id} gap={12} style={[{ minHeight: 58 }, line(i)]}>
                <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}><Icon n={h.icon} s={20} c={C.main} /></View>
                <Fill><Txt s={15} lh={20} w={600}>{h.id === 'eau' ? `${frAuto(st.glasses * 0.25)} litres d’eau` : h.name}</Txt><Txt s={13} lh={18} c={C.mute}>{h.id === 'eau' ? `${water} verres sur ${st.glasses}` : `${h.streak} jours de suite`}</Txt></Fill>
                <Check on={habitDone(s, h)} label={h.name} onPress={() => (h.id === 'eau' ? nav.navigate('Hydratation') : set((x) => ({ habits: x.habits.map((y) => (y.id === h.id ? { ...y, done: !y.done } : y)) })))} />
              </Row>
            ))}
          </Card>
        </Col>
      </Pad>
      <Sheet open={notif} onClose={() => setNotif(false)} title="Notifications">
        {notes.length ? <View>{notes.map((x, i) => <View key={i} style={[{ paddingVertical: 14 }, line(i)]}><Txt s={15}>{x}</Txt></View>)}</View> : <Txt s={15} c={C.mute}>Rien de nouveau. Tout est à jour.</Txt>}
      </Sheet>
      <Sheet open={add} onClose={() => setAdd(false)} title="Ajouter">
        <Btn kind="s" icon="fork" onPress={() => go('AjouterRepas')}>Un aliment ou un repas</Btn>
        <Btn kind="s" icon="scale" onPress={() => go('AjoutMesure')}>Une mesure</Btn>
        <Btn kind="s" icon="dumb" onPress={() => go('Seance')}>Une séance</Btn>
      </Sheet>
    </Screen>
  );
}
