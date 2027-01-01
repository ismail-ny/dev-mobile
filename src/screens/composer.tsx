import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { food, type Food } from '../data/foods';
import { MEALS, type MealIndex } from '../data/recipes';
import { amount, dh, foodTotals, fr, itemsTotals, price, round1, toGrams, unit, type Item } from '../lib/calc';
import { useNav } from '../nav';
import { eaten, logItems, uid, useStore, weekShopping } from '../store';
import { C, SHADOW } from '../theme';
import { Ask, Bar, between, Btn, Card, Check, Chip, Chips, Col, Cut, Field, Grid, H2, Icon, IconBtn, line, Mini, Nav, Note, num, Option, Pad, Radio, Row, Screen, Seg, Sheet, Thumb, Txt } from '../ui';
import { Bars } from '../charts';
import { DAY_SHORT, DAYS, dow, rangeLabel, today, weekOf } from '../lib/dates';
import { allowed } from '../lib/exclusions';
import { recipe } from '../data/recipes';
import { recipeTotals } from '../lib/calc';
import { dayItems, mealItems, plan } from '../store';

function Stepper({ i }: { i: 1 | 2 | 3 }) {
  return (
    <View accessible accessibilityLabel={`Étape ${i} sur 3`} style={{ flexDirection: 'row', paddingTop: 2, paddingHorizontal: 6, paddingBottom: 18 }}>
      {['Base', 'Ingrédients', 'Résumé'].map((t, k) => {
        const n = k + 1, done = n < i, on = n === i;
        return (
          <React.Fragment key={t}>
            <View style={{ alignItems: 'center', gap: 6, width: 84 }}>
              <View style={{ width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: on || done ? C.main : C.track }}>{done ? <Icon n="check" s={16} c={C.white} w={2.8} /> : <Txt w={600} c={on ? C.white : C.mute}>{n}</Txt>}</View>
              <Txt s={13} w={on ? 600 : 400} c={on ? C.dark : C.mute}>{t}</Txt>
            </View>
            {n < 3 ? <View style={{ flex: 1, height: 2, marginTop: 15, marginHorizontal: -22, backgroundColor: done ? C.main : C.track }} /> : null}
          </React.Fragment>
        );
      })}
    </View>
  );
}
const BASES: [string, string, number][] = [['poulet', 'Poulet', 150], ['saumon', 'Saumon', 150], ['oeufs', 'Œufs', 120], ['lentilles', 'Lentilles', 180]];
const SIDES = ['riz', 'brocoli', 'avocat', 'huile', 'tomates', 'carottes', 'poivrons'];
const short = (x: Food) => ({ poulet: 'Poulet', poivrons: 'Poivron', lentilles: 'Lentilles', riz: 'Riz cuit' })[x.id] ?? x.name;
const useDraft = () => {
  const { s, set } = useStore();
  const ok = allowed(s), bases = BASES.filter(([id]) => ok.food(id)), c = { ...s.compose, base: ok.food(s.compose.base) ? s.compose.base : bases[0]?.[0] ?? '' }, ids = [c.base, ...SIDES].filter((id) => id && ok.food(id));
  const items: Item[] = ids.filter((id) => (c.qty[id] ?? 0) > 0).map((id) => ({ kind: 'food', ref: id, qty: c.qty[id] }));
  return { s, set, c, bases, ids, items, t: itemsTotals(items) };
};

export function ComposerBase() {
  const nav = useNav();
  const { set, c, bases } = useDraft();
  const pick = (id: string, q: number) => set((x) => { const qty = { ...x.compose.qty }; BASES.forEach(([b]) => { qty[b] = 0; }); qty[id] = q; return { compose: { ...x.compose, base: id, qty } }; });
  const q0 = c.qty[c.base] ?? 0, t = itemsTotals(q0 ? [{ kind: 'food', ref: c.base, qty: q0 }] : []);
  return (
    <Screen bg={C.white} foot={<Row between gap={14}><View><Txt s={20} w={600} c={C.dark}>{`${fr(t.kcal)} kcal`}</Txt><Txt s={13} c={C.mute}>{price(t)}</Txt></View><Btn off={!q0 && bases.length > 0} style={{ paddingHorizontal: 34 }} onPress={() => nav.navigate('Composer')}>Suivant</Btn></Row>}>
      <Nav title="Composer mon repas" />
      <Stepper i={1} />
      <Pad gap={22} t={0}>
        <Col gap={10}><H2>Pour quel repas ?</H2><Chips>{([3, 1, 0, 2] as MealIndex[]).map((m) => <Chip key={m} on={c.meal === m} onPress={() => set((x) => ({ compose: { ...x.compose, meal: m } }))}>{MEALS[m]}</Chip>)}</Chips></Col>
        <Col gap={10}><H2>Choisis une protéine</H2>
          <Grid cols={2}>
            {bases.map(([id, t2, q]) => {
              const x = food(id), on = c.base === id && q0 > 0, v = foodTotals(x, q);
              return (
                <Pressable key={id} accessibilityRole="radio" accessibilityLabel={t2} accessibilityState={{ checked: on }} onPress={() => pick(id, q)} style={{ alignItems: 'center', gap: 6, paddingTop: 14, paddingHorizontal: 8, paddingBottom: 12, borderRadius: 16, borderWidth: 2, borderColor: on ? C.main : C.tile, backgroundColor: on ? C.soft : C.white }}>
                  <View style={{ position: 'absolute', right: 8, top: 8 }}><Radio on={on} /></View>
                  {x.img ? <Cut n={x.img} w={112} h={84} /> : null}<Txt s={15} lh={18} w={600} c={C.dark}>{t2}</Txt><Txt s={13} lh={16} c={C.mute}>{`${q} g · ${fr(v.kcal)} kcal`}</Txt><Txt lh={17} w={600}>{dh(v.price, 1)}</Txt>
                </Pressable>
              );
            })}
          </Grid>
          {bases.length ? null : <Txt s={15} c={C.mute}>Toutes les protéines proposées ici sont dans tes exclusions. Passe aux autres ingrédients.</Txt>}
        </Col>
      </Pad>
    </Screen>
  );
}

export function Composer() {
  const nav = useNav();
  const { set, c, ids, items, t } = useDraft();
  const [g, setG] = useState('Tout');
  const [ask, setAsk] = useState<Food | null>(null);
  const setQ = (id: string, q: number) => set((x) => ({ compose: { ...x.compose, qty: { ...x.compose.qty, [id]: Math.max(0, q) } } }));
  const step = (x: Food) => (x.ml ? 1 : ['riz', 'tomates'].includes(x.id) ? 20 : 10);
  const shown = ids.map(food).filter((x) => g === 'Tout' || x.group === g || (g === 'Légumes' && x.id === 'avocat'));
  return (
    <Screen foot={<Row between gap={14}><View style={{ flexShrink: 1 }}><Txt s={20} w={600} c={C.dark}>{dh(t.price, 1)}</Txt><Txt s={13} c={C.mute}>coût estimé</Txt></View><Btn off={!items.length} style={{ paddingHorizontal: 26 }} onPress={() => nav.navigate('ComposerResume')}>Voir le résumé</Btn></Row>}>
      <Nav title="Composer mon repas" />
      <Stepper i={2} />
      <Pad gap={16} t={0}>
        <View style={{ width: 318, height: 318, alignSelf: 'center' }}>
          <View style={{ position: 'absolute', left: 34, top: 34, right: 34, bottom: 34, borderRadius: 126, backgroundColor: C.soft }} />
          {ids.map((id, i) => {
            const a = ((-90 + 45 * i) * Math.PI) / 180, img = food(id).img;
            return (c.qty[id] ?? 0) > 0 && img ? <View key={id} style={{ position: 'absolute', left: Math.round(159 + 123 * Math.cos(a) - 35), top: Math.round(159 + 123 * Math.sin(a) - 35), width: 70, height: 70, borderRadius: 35, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', boxShadow: '0px 1px 4px rgba(34, 57, 44, 0.14)' }}><Cut n={img} w={52} h={50} /></View> : null;
          })}
          <View style={{ position: 'absolute', left: 89, top: 89, width: 140, height: 140, borderRadius: 70, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' }}><Txt s={36} lh={40} w={600} ls={-0.03} c={C.dark}>{fr(t.kcal)}</Txt><Txt c={C.mute}>kcal</Txt><Txt s={12} c={C.mute}>{`${items.length} ${items.length > 1 ? 'ingrédients' : 'ingrédient'}`}</Txt></View>
        </View>
        <Card style={{ flexDirection: 'row', paddingVertical: 14 }}>{([['protéines', t.prot], ['glucides', t.carb], ['lipides', t.fat]] as const).map(([l, v]) => <View key={l} style={{ flex: 1 }}><Txt s={18} w={600} c={C.dark} center>{`${fr(v)} g`}</Txt><Txt s={13} c={C.mute} center>{l}</Txt></View>)}</Card>
        <Chips>{['Tout', 'Protéines', 'Féculents', 'Légumes', 'Matières grasses'].map((x) => <Chip key={x} on={x === g} onPress={() => setG(x)}>{x}</Chip>)}</Chips>
        <Grid cols={2}>
          {shown.map((x) => {
            const q = c.qty[x.id] ?? 0, v = foodTotals(x, toGrams(x, q));
            return (
              <View key={x.id} style={{ alignItems: 'center', gap: 6, paddingTop: 14, paddingHorizontal: 8, paddingBottom: 10, borderRadius: 16, backgroundColor: C.white, borderWidth: 2, borderColor: q ? C.main : 'transparent', boxShadow: SHADOW }}>
                {x.img ? <Cut n={x.img} w={100} h={72} /> : null}<Txt s={15} lh={20} w={600} c={C.dark}>{short(x)}</Txt><Txt s={12} lh={16} c={C.mute}>{q ? `${fr(v.kcal)} kcal · ${dh(v.price, 1)}` : 'Pas dans le repas'}</Txt>
                <Row between style={{ alignSelf: 'stretch' }}><Mini n="minus" label={`Diminuer : ${short(x)}`} onPress={() => setQ(x.id, q - step(x))} /><Pressable accessibilityRole="button" accessibilityLabel={`Saisir la quantité : ${short(x)}`} hitSlop={10} onPress={() => setAsk(x)}><Txt w={600}>{`${q} ${unit(x)}`}</Txt></Pressable><Mini n="plus" label={`Augmenter : ${short(x)}`} onPress={() => setQ(x.id, q + step(x))} /></Row>
              </View>
            );
          })}
        </Grid>
        <Txt s={13} c={C.mute}>Calcul : quantité × valeur pour 100 g ÷ 100. Pour l’huile, 1 ml = 0,92 g. Prix de référence, décembre 2026.</Txt>
      </Pad>
      <Ask open={!!ask} onClose={() => setAsk(null)} title={ask ? short(ask) : ''} numeric label={`Quantité en ${ask ? unit(ask) : 'g'}`} initial={ask ? String(c.qty[ask.id] ?? 0) : ''} check={between(0, 2000)} onOk={(v) => { if (ask) setQ(ask.id, Math.round(num(v))); }} />
    </Screen>
  );
}

export function ComposerResume() {
  const nav = useNav();
  const { s, set, c, items, t } = useDraft();
  const names = items.map((i) => short(food(i.ref)).replace(' cuit', '').toLowerCase()).filter((x) => x !== 'huile d’olive' && x !== 'brocoli').slice(0, 3);
  const [name, setName] = useState(`Bol ${names.length > 1 ? `${names.slice(0, -1).join(', ')} et ${names[names.length - 1]}` : names[0] ?? 'maison'}`);
  const [keep, setKeep] = useState(true);
  const e = eaten(s), kcal = Math.round(e.kcal) + Math.round(t.kcal), cost = round1(e.price) + round1(t.price), m = MEALS[c.meal].toLowerCase(), art = c.meal === 2 ? 'à la' : 'au';
  const save = () => { set((x) => ({ ...logItems(x, today(), c.meal, items), compose: { ...x.compose, qty: {} }, saved: keep ? [...x.saved, { id: uid(), name: name.trim() || 'Mon repas', items }] : x.saved })); nav.reset({ index: 0, routes: [{ name: 'Journal' }] }); };
  return (
    <Screen bg={C.white} foot={<Btn onPress={save} off={!items.length}>{`Ajouter ${art} ${m}`}</Btn>}>
      <Nav title="Composer mon repas" />
      <Stepper i={3} />
      <Pad t={0}>
        <Field label="Nom du repas" value={name} onChangeText={setName} />
        <View style={{ padding: 18, borderRadius: 16, backgroundColor: C.dark }}>
          <Row between style={{ alignItems: 'flex-end' }}><View><Txt c={C.onDark}>Total</Txt><Txt s={32} lh={38} w={600} ls={-0.025} c={C.white}>{`${fr(t.kcal)} kcal`}</Txt></View><View><Txt c={C.onDark} style={{ textAlign: 'right' }}>Coût estimé</Txt><Txt s={22} lh={36} w={600} c={C.white} style={{ textAlign: 'right' }}>{dh(t.price, 1)}</Txt></View></Row>
          <Row style={{ marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: C.darkLine }}>{([['protéines', t.prot], ['glucides', t.carb], ['lipides', t.fat]] as const).map(([l, v]) => <View key={l} style={{ flex: 1 }}><Txt s={18} w={600} c={C.white}>{`${fr(v)} g`}</Txt><Txt s={13} c={C.onDark}>{l}</Txt></View>)}</Row>
        </View>
        <View><H2 action="Modifier" onPress={() => nav.goBack()}>Ingrédients</H2>{items.map((i, k) => { const x = food(i.ref); return <Row key={i.ref} gap={12} style={[{ paddingVertical: 9 }, line(k)]}><Thumb n={x.img} letter={x.name} s={48} k={0.84} /><Txt s={15} w={600} style={{ flex: 1 }}>{short(x)}</Txt><Txt c={C.mute}>{`${i.qty} ${unit(x)}`}</Txt><Txt w={600} style={{ width: 72, textAlign: 'right' }}>{`${fr(itemsTotals([i]).kcal)} kcal`}</Txt></Row>; })}</View>
        <Col gap={8} style={{ paddingVertical: 14, paddingHorizontal: 16, borderRadius: 16, backgroundColor: C.soft }}>
          <Txt w={600}>{`Si tu l’ajoutes ${art} ${m}`}</Txt>
          <Row between><Txt>Calories du jour</Txt><Txt w={600} c={kcal > s.settings.kcal ? C.warnText : C.dark}>{`${fr(kcal)} sur ${fr(s.settings.kcal)}`}</Txt></Row>
          <Row between><Txt>Dépenses du jour</Txt><Txt w={600} c={cost > s.settings.budget ? C.warnText : C.dark}>{`${dh(cost, 1)} sur ${dh(s.settings.budget)}`}</Txt></Row>
        </Col>
        <Row gap={12} style={{ minHeight: 44 }}><Check s={22} tint={C.main} on={keep} onPress={() => setKeep(!keep)} label="Garder dans mes recettes" /><Txt s={15} style={{ flex: 1 }} onPress={() => setKeep(!keep)}>Garder dans mes recettes</Txt></Row>
      </Pad>
    </Screen>
  );
}

const AISLES = ['Fruits et légumes', 'Viandes et poissons', 'Crèmerie et œufs', 'Épicerie'] as const;
export function Courses() {
  const { s, set } = useStore();
  const [ask, setAsk] = useState(false);
  const [menu, setMenu] = useState(false);
  const list = weekShopping(s), total = list.reduce((a, x) => a + (x.price ?? 0), 0);
  const n = list.length + s.extras.length, done = list.filter((x) => s.checked.includes(x.food.id)).length + s.extras.filter((x) => x.checked).length;
  const row = (id: string, name: string, on: boolean, qty: string, cost: string, i: number, press: () => void, del: () => void) => (
    <Row key={id} gap={12} style={[{ minHeight: 48 }, line(i)]}>
      <Check s={22} on={on} onPress={press} label={name} />
      <Pressable accessibilityHint="Appui long pour retirer" onPress={press} onLongPress={del} style={{ flex: 1 }}><Txt s={15} lh={19} c={on ? C.mute : C.text} style={on ? { textDecorationLine: 'line-through' } : undefined}>{name}</Txt></Pressable>
      <Txt c={C.mute}>{qty}</Txt><Txt w={600} c={on ? C.mute : C.text} style={{ width: 62, textAlign: 'right' }}>{cost}</Txt>
    </Row>
  );
  return (
    <Screen tab="n">
      <Nav title="Liste de courses" right={<IconBtn n="more" label="Options" onPress={() => setMenu(true)} />} />
      <Pad gap={12}>
        <Card gap={10} style={{ padding: 16 }}>
          <Row between style={{ alignItems: 'flex-end' }}><View><Txt c={C.mute}>Total estimé</Txt><Txt s={28} lh={34} w={600} ls={-0.02} c={C.dark}>{dh(total, 1)}</Txt></View><Txt c={C.mute}>{`${done} articles sur ${n}`}</Txt></Row>
          <Bar v={n ? (done / n) * 100 : 0} c={C.ok} /><Txt s={13} c={C.mute}>{`Quantités cumulées des repas prévus, du ${rangeLabel(today(), weekOf(today())[6])}.`}</Txt>
        </Card>
        {AISLES.map((a) => { const l = list.filter((x) => x.food.aisle === a); return l.length ? <Card key={a} style={{ paddingTop: 14, paddingHorizontal: 16, paddingBottom: 4 }}><H2>{a}</H2>{l.map((x, i) => row(x.food.id, x.food.name, s.checked.includes(x.food.id), amount(x.food, x.g), x.price === null ? 'n. d.' : dh(x.price, 1), i, () => set((p) => ({ checked: p.checked.includes(x.food.id) ? p.checked.filter((y) => y !== x.food.id) : [...p.checked, x.food.id] })), () => set((p) => ({ removed: [...p.removed, x.food.id] }))))}</Card> : null; })}
        {s.extras.length ? <Card style={{ paddingTop: 14, paddingHorizontal: 16, paddingBottom: 4 }}><H2>Ajoutés par toi</H2>{s.extras.map((x, i) => row(x.id, x.name, x.checked, '', 'n. d.', i, () => set((p) => ({ extras: p.extras.map((y) => (y.id === x.id ? { ...y, checked: !y.checked } : y)) })), () => set((p) => ({ extras: p.extras.filter((y) => y.id !== x.id) }))))}<Txt s={12} c={C.mute} style={{ paddingVertical: 8 }}>Prix non renseigné : ces articles ne sont pas comptés dans le total.</Txt></Card> : null}
        <Btn kind="s" icon="plus" onPress={() => setAsk(true)}>Ajouter un article</Btn>
      </Pad>
      <Ask open={ask} onClose={() => setAsk(false)} title="Ajouter un article" label="Nom de l’article" cta="Ajouter" onOk={(v) => set((p) => ({ extras: [...p.extras, { id: uid(), name: v, checked: false }] }))} />
      <Sheet open={menu} onClose={() => setMenu(false)} title="Liste de courses">
        <View>
          <Option i={0} onPress={() => { set((p) => ({ checked: weekShopping(p).map((x) => x.food.id), extras: p.extras.map((x) => ({ ...x, checked: true })) })); setMenu(false); }}>Tout cocher</Option>
          <Option i={1} onPress={() => { set((p) => ({ checked: [], extras: p.extras.map((x) => ({ ...x, checked: false })) })); setMenu(false); }}>Tout décocher</Option>
          <Option i={2} onPress={() => { set((p) => ({ removed: [...p.removed, ...p.checked], extras: p.extras.filter((x) => !x.checked) })); setMenu(false); }}>Retirer les articles cochés</Option>
          <Option i={3} onPress={() => { set(() => ({ removed: [], checked: [] })); setMenu(false); }}>Refaire la liste depuis le programme</Option>
        </View>
        <Txt s={13} c={C.mute}>Pour retirer un seul article, garde le doigt appuyé dessus.</Txt>
      </Sheet>
    </Screen>
  );
}

export function Budget() {
  const nav = useNav();
  const { s, set } = useStore();
  const [per, setPer] = useState<'Jour' | 'Semaine'>('Semaine');
  const [ask, setAsk] = useState(false);
  const B = s.settings.budget, dates = weekOf(today()), TODAY = dow(today()), days = dates.map((d) => itemsTotals(dayItems(s, d)).price), week = days.reduce((a, b) => a + b, 0);
  const isW = per === 'Semaine', used = isW ? week : days[TODAY], max = isW ? B * 7 : B, left = max - used;
  const mealsOf = (d: number) => [0, 1, 2, 3].map((m) => itemsTotals(mealItems(s, dates[d], m)).price);
  const byMeal = isW ? DAYS.map((_, i) => mealsOf(i)).reduce((a, b) => a.map((x, i) => x + b[i]), [0, 0, 0, 0]) : mealsOf(TODAY);
  const over = days.map((v, i) => (v > B ? DAYS[i].toLowerCase() : '')).filter(Boolean);
  const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
  const sm = recipeTotals(recipe('saumon')).price, tj = recipeTotals(recipe('tajine')).price;
  const salmon = allowed(s).recipe(recipe('tajine')) && days.some((v, i) => v > B && plan(s, dates[i]).flat().some((x) => x.ref === 'saumon' && x.kind === 'recipe'));
  return (
    <Screen tab="n">
      <Nav title="Budget alimentaire" right={<IconBtn n="edit" label="Modifier le budget" c={C.main} onPress={() => setAsk(true)} />} />
      <Pad gap={14}>
        <Seg s={15} items={['Jour', 'Semaine'] as const} value={per} onChange={setPer} />
        <Card gap={12} style={{ padding: 18 }}>
          <View><Txt c={C.mute}>{left >= 0 ? 'Reste disponible' : 'Dépassement prévu'}</Txt><Txt s={38} lh={44} w={600} ls={-0.03} c={left >= 0 ? C.dark : C.over}>{dh(Math.abs(left), 1)}</Txt></View>
          <Bar v={(used / max) * 100} c={left >= 0 ? C.main : C.over} h={8} /><Row between><Txt w={500}>{`${dh(used, 1)} prévus`}</Txt><Txt c={C.mute}>{`sur ${dh(max)}`}</Txt></Row>
          <Txt s={13} c={C.mute}>Estimation à partir des repas notés et prévus, pas des achats réels.</Txt>
        </Card>
        {over.length ? (
          <Note icon="warn" bg={C.warnSoft} c={C.warnText}>
            <Txt s={15} w={600} c={C.warnText}>{`${cap(over.length > 1 ? `${over.slice(0, -1).join(', ')} et ${over[over.length - 1]}` : over[0])} ${over.length > 1 ? 'dépassent' : 'dépasse'} ${dh(B)}`}</Txt>
            <Txt c={C.warnText}>{salmon ? `Le saumon coûte ≈ ${dh(sm)} par portion. Un tajine de poisson ferait économiser ${dh(sm - tj)}.` : 'Choisis un plat moins cher pour ces jours-là.'}</Txt>
            <Pressable accessibilityRole="link" onPress={() => nav.navigate('Suggestions')} style={{ paddingTop: 10, paddingBottom: 4 }}><Txt w={600} c={C.warnText} style={{ textDecorationLine: 'underline' }}>Voir les alternatives</Txt></Pressable>
          </Note>
        ) : null}
        <Card gap={14} style={{ padding: 16 }}><H2>Par jour</H2><Bars values={days} labels={[...DAY_SHORT]} limit={B} warn sel={TODAY} label={`Dépenses prévues par jour en dirhams, limite à ${B}`} /><Txt s={13} c={C.mute}>{`En DH. Le pointillé marque la limite de ${B} DH par jour.`}</Txt></Card>
        <Card gap={14} style={{ padding: 16 }}><H2>Par repas</H2>{MEALS.map((l, i) => <Col key={l} gap={6}><Row between><Txt s={15}>{l}</Txt><Txt s={15} w={600}>{dh(byMeal[i], 1)}</Txt></Row><Bar v={(byMeal[i] / Math.max(...byMeal, 0.01)) * 100} c={C.saffron} /></Col>)}</Card>
      </Pad>
      <Ask open={ask} onClose={() => setAsk(false)} title="Budget par jour" label="Montant en DH" numeric initial={String(B)} check={between(5, 2000)} help="Le budget de la semaine est calculé sur 7 jours." onOk={(v) => set((x) => ({ settings: { ...x.settings, budget: Math.round(num(v)) } }))} />
    </Screen>
  );
}
