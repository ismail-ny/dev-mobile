import { useState } from 'react';
import { Pressable, Share, View } from 'react-native';
import { DAYS, FIRST_DATE, TODAY, type Entry } from '../data/demo';
import { food, LISTED, type Food } from '../data/foods';
import { MEALS, RECIPES, recipe, type MealIndex, type Recipe } from '../data/recipes';
import { amount, dh, foodTotals, fr, itemsTotals, itemTotals, matches, price, recipeTotals, round1, toGrams, unit, type Item, type Totals } from '../lib/calc';
import { useNav, useParams } from '../nav';
import { dayItems, eaten, entries, itemName, logItems, setPlan, toggle, useStore } from '../store';
import { C } from '../theme';
import { Ask, Bar, between, Btn, Card, Chip, Chips, Col, Cut, Dark, DarkBtn, Empty, Fill, Grid, H1, H2, Icon, IconBtn, line, Mini, Nav, num, Option, Pad, Photo, Picker, Ring, Row, Screen, Search, Seg, Sheet, Stats, Tag, Thumb, Txt } from '../ui';
import { recipeThumb } from './accueil';

const Range = ({ t, v, r: [lo, hi], c }: { t: string; v: number; r: [number, number]; c: string }) => {
  const mx = hi * 1.25;
  return (
    <Fill>
      <Txt s={13} lh={18} c={C.mute}>{t}</Txt><Txt s={17} w={600} c={C.dark}>{`${fr(v)} g`}</Txt>
      <View style={{ marginTop: 6, marginBottom: 5 }}><Bar v={(v / mx) * 100} c={c} h={8} /><View style={{ position: 'absolute', left: `${(lo / mx) * 100}%`, width: `${((hi - lo) / mx) * 100}%`, top: -3, height: 14, borderWidth: 1.5, borderColor: C.dark, borderRadius: 5 }} /></View>
      <Txt s={12} lh={16} c={C.mute}>{`${lo} à ${hi} g`}</Txt>
    </Fill>
  );
};
export const RANGES = { prot: [105, 140], carb: [200, 250], fat: [58, 76] } as Record<'prot' | 'carb' | 'fat', [number, number]>;
const portion = (e: Item) => (e.kind === 'food' ? `${fr(e.qty)} ${unit(food(e.ref))}` : e.ref === 'yaourt' ? `${e.qty} ${e.qty > 1 ? 'bols' : 'bol'}` : `${e.qty} ${e.qty > 1 ? 'portions' : 'portion'}`);

export function Journal() {
  const nav = useNav();
  const { s, set } = useStore();
  const [day, setDay] = useState(TODAY);
  const [sel, setSel] = useState<Entry | null>(null);
  const [edit, setEdit] = useState<Entry | null>(null);
  const t = eaten(s, day), left = s.settings.kcal - t.kcal;
  const open = (meal: MealIndex, to: 'AjouterRepas' | 'ComposerBase') => {
    set((x) => (to === 'AjouterRepas' ? { adding: { day, meal, items: x.adding.meal === meal && x.adding.day === day ? x.adding.items : [] } } : { compose: { ...x.compose, meal } }));
    nav.navigate(to);
  };
  return (
    <Screen tab="n" top={C.dark} light fab="Ajouter un aliment" onFab={() => { const m = ([3, 2, 1, 0] as MealIndex[]).find((x) => !entries(s, day, x).length) ?? 2; open(m, 'AjouterRepas'); }}>
      <Dark b={78}>
        <Row between><DarkBtn n="back" label="Jour précédent" onPress={() => setDay(Math.max(0, day - 1))} /><View><Txt role="header" s={18} w={600} c={C.white} center>{day === TODAY ? 'Aujourd’hui' : day === TODAY - 1 ? 'Hier' : day === TODAY + 1 ? 'Demain' : DAYS[day]}</Txt><Txt s={13} c={C.onDark} center>{`${FIRST_DATE + day} décembre`}</Txt></View><DarkBtn n="next" label="Jour suivant" onPress={() => setDay(Math.min(6, day + 1))} /></Row>
        <Row between style={{ marginTop: 20 }}>
          <View style={{ width: 86 }}><Txt s={21} w={600} c={C.white} center>{fr(t.kcal)}</Txt><Txt s={12} c={C.onDark} center>consommées</Txt></View>
          <Ring v={(t.kcal / s.settings.kcal) * 100} s={148} sw={12} c={C.white} bg={C.darkSoft} label={`${fr(t.kcal)} kcal sur ${fr(s.settings.kcal)}`}><Txt s={34} lh={38} w={600} ls={-0.03} c={C.white}>{fr(Math.abs(left))}</Txt><Txt s={12} lh={16} c={C.onDark}>{left >= 0 ? 'kcal restantes' : 'kcal en plus'}</Txt></Ring>
          <View style={{ width: 86 }}><Txt s={21} w={600} c={C.white} center>{fr(s.settings.kcal)}</Txt><Txt s={12} c={C.onDark} center>objectif</Txt></View>
        </Row>
      </Dark>
      <Pad gap={12} t={0} b={96}>
        <Card style={{ flexDirection: 'row', gap: 16, padding: 16, marginTop: -56 }}><Range t="Protéines" v={t.prot} r={RANGES.prot} c={C.main} /><Range t="Glucides" v={t.carb} r={RANGES.carb} c={C.saffron} /><Range t="Lipides" v={t.fat} r={RANGES.fat} c={C.brick} /></Card>
        {([3, 2, 1, 0] as MealIndex[]).map((m) => {
          const e = entries(s, day, m), plan = s.plan[day][m], pt = itemsTotals(plan), first = plan[0];
          return (
            <Card key={m} style={{ paddingTop: 12, paddingHorizontal: 16, paddingBottom: 8 }}>
              <Row between><Txt s={17} w={600} c={C.dark}>{MEALS[m]}</Txt><Row gap={4}><Txt c={C.mute}>{e.length ? `${fr(itemsTotals(e).kcal)} kcal` : plan.length ? `prévu : ${fr(pt.kcal)} kcal` : 'rien de prévu'}</Txt><IconBtn n="plus" label={`Ajouter au ${MEALS[m].toLowerCase()}`} bg={C.soft} c={C.main} s={36} style={{ marginVertical: 4, marginLeft: 6 }} onPress={() => open(m, 'AjouterRepas')} /></Row></Row>
              {e.map((x) => {
                const th = recipeThumb(x);
                return (
                  <Row key={x.id} gap={12} style={[{ paddingVertical: 10 }, line(1)]}>
                    <Thumb n={x.ref === 'poulet' && x.kind === 'recipe' ? 'poulet' : th} letter={itemName(x)} s={58} />
                    <Fill><Txt s={15} lh={20} w={600}>{itemName(x)}</Txt><Txt s={13} lh={18} c={C.mute}>{portion(x)}</Txt></Fill>
                    <Txt w={600}>{`${fr(itemTotals(x).kcal)} kcal`}</Txt>
                    <Pressable accessibilityRole="button" accessibilityLabel={`Modifier ou supprimer ${itemName(x)}`} onPress={() => setSel(x)} style={{ width: 32, height: 44, marginRight: -8, alignItems: 'center', justifyContent: 'center' }}><Icon n="more" s={20} c={C.mute} /></Pressable>
                  </Row>
                );
              })}
              {!e.length && first ? (
                <>
                  <Row gap={14} style={[{ paddingVertical: 12 }, line(1)]}><Thumb n={recipeThumb(first)} letter="R" s={76} /><Fill><Txt s={15} lh={20} w={600}>{plan.map((i, k) => (k ? itemName(i).charAt(0).toLowerCase() + itemName(i).slice(1) : itemName(i))).join(', ')}</Txt><Txt s={13} c={C.mute}>{price(pt)}</Txt></Fill></Row>
                  <Row gap={8} style={{ paddingBottom: 8 }}><Btn small style={{ flex: 1 }} onPress={() => set((x) => logItems(x, day, m, x.plan[day][m]))}>Valider</Btn><Btn small kind="s" style={{ flex: 1 }} onPress={() => open(m, 'ComposerBase')}>Composer</Btn></Row>
                </>
              ) : null}
            </Card>
          );
        })}
        <Row gap={10}><Btn kind="s" icon="chart" s={15} style={{ flex: 1, paddingHorizontal: 10 }} onPress={() => nav.navigate('NutritionSemaine')}>Ma semaine</Btn><Btn kind="s" icon="cart" s={15} style={{ flex: 1, paddingHorizontal: 10 }} onPress={() => nav.navigate('Courses')}>Courses</Btn></Row>
      </Pad>
      <Sheet open={!!sel} onClose={() => setSel(null)} title={sel ? itemName(sel) : ''}>
        <View>
          <Option i={0} onPress={() => { setEdit(sel); setSel(null); }}>Modifier la quantité</Option>
          <Option i={1} onPress={() => { const x = sel; setSel(null); if (x) nav.navigate(x.kind === 'food' ? 'Aliment' : 'Recette', { id: x.ref }); }}>Voir la fiche</Option>
          <Option i={2} red onPress={() => { const x = sel; set((p) => ({ log: p.log.filter((y) => y.id !== x?.id) })); setSel(null); }}>Supprimer du journal</Option>
        </View>
      </Sheet>
      <Ask open={!!edit} onClose={() => setEdit(null)} title="Modifier la quantité" numeric label={edit?.kind === 'food' ? `Quantité en ${unit(food(edit.ref))}` : 'Nombre de portions'} initial={edit ? String(edit.qty).replace('.', ',') : ''} check={edit?.kind === 'food' ? between(1, 3000) : between(0.25, 20)} onOk={(v) => { const id = edit?.id; set((p) => ({ log: p.log.map((y) => (y.id === id ? { ...y, qty: num(v) } : y)) })); }} />
    </Screen>
  );
}

const STEP = (x: Food) => (x.ml ? 5 : 10);
export function AjouterRepas() {
  const nav = useNav();
  const { s, set } = useStore();
  const [q, setQ] = useState('');
  const { items, meal, day } = s.adding, t = itemsTotals(items);
  const setItems = (n: Item[]) => set((x) => ({ adding: { ...x.adding, items: n } }));
  const qty = (id: string) => items.find((i) => i.kind === 'food' && i.ref === id)?.qty ?? 0;
  const change = (x: Food, d: number) => {
    const old = qty(x.id), n = Math.max(0, old + d);
    setItems(old ? (n ? items.map((i) => (i.ref === x.id && i.kind === 'food' ? { ...i, qty: n } : i)) : items.filter((i) => !(i.ref === x.id && i.kind === 'food'))) : [...items, { kind: 'food', ref: x.id, qty: x.portion }]);
  };
  const row = (x: Food, i: number) => {
    const n = qty(x.id), v = foodTotals(x, toGrams(x, n));
    return (
      <Row key={x.id} gap={10} style={[{ paddingVertical: 10 }, line(i)]}>
        <Thumb n={x.img} letter={x.name} s={54} k={0.86} />
        <Fill><Txt s={15} lh={20} w={600}>{x.name}</Txt><Txt s={13} lh={18} c={C.mute}>{n ? `${fr(v.kcal)} kcal · ${x.price === null ? 'prix indisponible' : dh(v.price, 1)}` : `${fr(x.kcal)} kcal pour 100 g`}</Txt></Fill>
        {n ? <Row><Mini n="minus" label={`Diminuer : ${x.name}`} onPress={() => change(x, -STEP(x))} /><Txt w={600} center style={{ width: 44 }}>{`${n} ${unit(x)}`}</Txt><Mini n="plus" label={`Augmenter : ${x.name}`} onPress={() => change(x, STEP(x))} /></Row> : <Mini n="plus" label={`Ajouter : ${x.name}`} onPress={() => change(x, 0)} />}
      </Row>
    );
  };
  const inside = items.filter((i) => i.kind === 'food'), dishes = items.filter((i) => i.kind === 'recipe');
  const found = LISTED.filter((x) => matches(x.name, q));
  const often = ['oeufs', 'avocat', 'banane', 'riz', 'fraises'].map(food).filter((x) => !qty(x.id)).slice(0, 3);
  const n = items.length;
  const save = () => { set((x) => ({ ...logItems(x, day, meal, items), adding: { ...x.adding, items: [] } })); nav.reset({ index: 0, routes: [{ name: 'Journal' }] }); };
  return (
    <Screen bg={C.white} top={C.dark} light foot={<Row between gap={14}><View style={{ flexShrink: 1 }}><Txt s={20} w={600} c={C.dark}>{`${fr(t.kcal)} kcal`}</Txt><Txt s={13} c={C.mute}>{`${n} ${n > 1 ? 'aliments' : 'aliment'} · ${price(t)}`}</Txt></View><Btn off={!n} onPress={save} style={{ paddingHorizontal: 28 }}>Enregistrer</Btn></Row>}>
      <View style={{ backgroundColor: C.dark, paddingTop: 12 }}><View style={{ width: 44, height: 5, borderRadius: 3, backgroundColor: '#7F9885', alignSelf: 'center', marginBottom: 12 }} /><View style={{ height: 28, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: C.white }} /></View>
      <Row between style={{ marginTop: -10, paddingLeft: 20, paddingRight: 10, paddingBottom: 12 }}><H1>{`Ajouter ${meal === 2 ? 'à la collation' : `au ${MEALS[meal].toLowerCase()}`}`}</H1><IconBtn n="x" label="Fermer" onPress={() => nav.goBack()} /></Row>
      <Pad t={0}>
        <Seg items={['Aliments', 'Recettes', 'Composer'] as const} value="Aliments" onChange={(v) => { if (v === 'Recettes') nav.navigate('Recettes'); if (v === 'Composer') { set((x) => ({ compose: { ...x.compose, meal } })); nav.navigate('ComposerBase'); } }} />
        <Search ph="Rechercher un aliment" value={q} onChange={setQ} />
        {q ? <View><H2>{`${found.length} ${found.length > 1 ? 'résultats' : 'résultat'}`}</H2><View style={{ marginTop: 4 }}>{found.length ? found.map(row) : <Empty>Aucun aliment trouvé. Essaie un autre mot.</Empty>}</View></View> : (
          <>
            {n ? (
              <View><H2>Dans ce repas</H2><View style={{ marginTop: 4 }}>
                {inside.map((i, k) => row(food(i.ref), k))}
                {dishes.map((i, k) => <Row key={i.ref} gap={10} style={[{ paddingVertical: 10 }, line(k + inside.length)]}><Thumb n={recipeThumb(i)} s={54} k={0.86} /><Fill><Txt s={15} lh={20} w={600}>{itemName(i)}</Txt><Txt s={13} lh={18} c={C.mute}>{`${fr(itemTotals(i).kcal)} kcal · 1 portion`}</Txt></Fill><IconBtn n="trash" label={`Retirer ${itemName(i)}`} c={C.mute} onPress={() => setItems(items.filter((z) => z !== i))} /></Row>)}
              </View></View>
            ) : null}
            <View><H2 action="Catalogue" onPress={() => nav.navigate('Aliments')}>Souvent ajoutés</H2><View style={{ marginTop: 4 }}>{often.map(row)}</View></View>
            <Col gap={10}><H2>Plats prêts à noter</H2>
              <Chips>{['omelette', 'salade', 'caprese', 'tajine', 'saumon', 'yaourt', 'avoine'].map(recipe).map((r) => (
                <Pressable key={r.id} accessibilityRole="button" accessibilityLabel={`Ajouter ${r.name}`} onPress={() => { if (!dishes.some((i) => i.ref === r.id)) setItems([...items, { kind: 'recipe', ref: r.id, qty: 1 }]); }} style={{ width: 128, alignItems: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 10, borderRadius: 16, backgroundColor: C.soft }}>
                  {r.cut ? <Cut n={r.cut} w={96} h={78} /> : null}<Txt lh={18} w={600} c={C.dark} center>{r.name}</Txt><Txt s={13} c={C.mute} center style={{ marginTop: 'auto' }}>{`${fr(recipeTotals(r).kcal)} kcal`}</Txt>
                </Pressable>
              ))}</Chips>
            </Col>
            {s.saved.length ? <View><H2>Mes repas enregistrés</H2>{s.saved.map((m, i) => <Row key={m.id} gap={10} style={[{ paddingVertical: 10 }, line(i)]}><Fill><Txt s={15} lh={20} w={600}>{m.name}</Txt><Txt s={13} c={C.mute}>{`${fr(itemsTotals(m.items).kcal)} kcal · ${price(itemsTotals(m.items))}`}</Txt></Fill><Mini n="plus" label={`Ajouter ${m.name}`} onPress={() => setItems([...items.filter((a) => !m.items.some((b) => b.ref === a.ref && b.kind === a.kind)), ...m.items])} /></Row>)}</View> : null}
          </>
        )}
      </Pad>
    </Screen>
  );
}

const GROUPS = ['Protéines', 'Féculents', 'Légumes', 'Fruits'] as const;
export function Aliments() {
  const nav = useNav();
  const { s } = useStore();
  const [q, setQ] = useState('');
  const [g, setG] = useState<string>('Tous');
  const [fav, setFav] = useState(false);
  const list = LISTED.filter((x) => matches(x.name, q) && (g === 'Tous' || x.group === g) && (!fav || s.favFoods.includes(x.id)));
  return (
    <Screen tab="n">
      <Nav title="Aliments" />
      <Pad gap={16}>
        <Search ph="Rechercher un aliment" value={q} onChange={setQ} right={<IconBtn n={fav ? 'heart' : 'filter'} fill={fav ? C.main : undefined} label={fav ? 'Afficher tous les aliments' : 'Afficher mes favoris'} bg={C.soft} c={C.main} s={48} onPress={() => setFav(!fav)} />} />
        <Chips>{['Tous', ...GROUPS].map((x) => <Chip key={x} on={x === g} onPress={() => setG(x)}>{x}</Chip>)}</Chips>
        <Txt s={13} c={C.mute} style={{ marginTop: -4, marginBottom: -6 }}>Calories et prix estimé pour 100 g</Txt>
        {list.length ? (
          <Grid cols={3}>
            {list.map((x) => (
              <Card key={x.id} gap={8} onPress={() => nav.navigate('Aliment', { id: x.id })} label={x.name} style={{ flex: 1, paddingTop: 10, paddingHorizontal: 10, paddingBottom: 12 }}>
                <View style={{ height: 88, borderRadius: 12, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}>{x.img ? <Cut n={x.img} w={82} h={76} /> : null}</View>
                <View><Txt lh={18} w={600} c={C.dark}>{x.short ?? x.name}</Txt><Txt s={13} lh={18}>{`${fr(x.kcal)} kcal`}</Txt><Txt s={x.price === null ? 11 : 12} lh={17} w={x.price === null ? 500 : 400} c={x.price === null ? C.warnText : C.mute}>{x.price === null ? 'Prix indisponible' : dh(x.price, 1)}</Txt></View>
              </Card>
            ))}
          </Grid>
        ) : <Empty>Aucun aliment ne correspond.</Empty>}
        <Txt s={13} c={C.mute}>Les prix sont des estimations, pas des tarifs garantis en magasin.</Txt>
      </Pad>
    </Screen>
  );
}

export function Aliment() {
  const nav = useNav();
  const x = food(useParams<'Aliment'>().id);
  const { s, set } = useStore();
  const [n, setN] = useState(x.portion);
  const t = foodTotals(x, toGrams(x, n)), base = foodTotals(x, 100), un = unit(x), fav = s.favFoods.includes(x.id), st = STEP(x);
  const rows: [string, string, string][] = [['Énergie', `${fr(t.kcal)} kcal`, `${fr(base.kcal)} kcal`], ['Protéines', `${fr(t.prot, 1)} g`, `${fr(base.prot, 1)} g`], ['Glucides', `${fr(t.carb, 1)} g`, `${fr(base.carb, 1)} g`], ['Lipides', `${fr(t.fat, 1)} g`, `${fr(base.fat, 1)} g`], ['Prix estimé', x.price === null ? 'n. d.' : dh(t.price, 1), x.price === null ? 'n. d.' : dh(x.price, 1)]];
  const add = () => { set((p) => ({ adding: { ...p.adding, items: [...p.adding.items.filter((i) => !(i.kind === 'food' && i.ref === x.id)), { kind: 'food', ref: x.id, qty: n }] } })); nav.popTo('AjouterRepas'); };
  return (
    <Screen bg={C.white} top={C.soft} foot={<Row between gap={14}><View style={{ flexShrink: 1 }}><Txt s={20} w={600} c={C.dark}>{`${fr(t.kcal)} kcal`}</Txt><Txt s={13} c={C.mute}>{price(t)}</Txt></View><Btn onPress={add} style={{ paddingHorizontal: 26 }}>Ajouter au repas</Btn></Row>}>
      <View style={{ backgroundColor: C.soft, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, paddingBottom: 22 }}>
        <Nav right={<IconBtn n="heart" label={fav ? 'Retirer des favoris' : 'Ajouter aux favoris'} c={C.main} fill={fav ? C.main : undefined} onPress={() => set((p) => ({ favFoods: toggle(p.favFoods, x.id) }))} />} />
        {x.img ? <Cut n={x.img} w="100%" h={220} /> : <View style={{ height: 120, alignItems: 'center', justifyContent: 'center' }}><Txt s={56} lh={64} w={600} c={C.main}>{x.name.charAt(0)}</Txt></View>}
      </View>
      <Pad t={20}>
        <View><H1>{x.name}</H1><Txt s={15} c={C.mute} style={{ marginTop: 4 }}>{x.note ?? x.group}</Txt></View>
        <Row between><View><Txt c={C.mute}>Portion</Txt><Txt s={24} w={600} c={C.dark}>{`${fr(n)} ${un}`}</Txt></View><Row gap={8}><Mini n="minus" label="Diminuer la portion" onPress={() => setN(Math.max(st, n - st))} /><Mini n="plus" label="Augmenter la portion" onPress={() => setN(Math.min(2000, n + st))} /></Row></Row>
        <Stats bg={C.soft} items={[[fr(t.kcal), 'kcal'], [`${fr(t.prot, 1)} g`, 'protéines'], [`${fr(t.carb, 1)} g`, 'glucides'], [`${fr(t.fat, 1)} g`, 'lipides']]} />
        <View>
          <Row style={{ alignItems: 'flex-end', paddingBottom: 6 }}><Fill><H2>Valeurs</H2></Fill><Txt s={13} w={500} c={C.mute} style={{ width: 80, textAlign: 'right' }}>{`${fr(n)} ${un}`}</Txt><Txt s={13} w={500} c={C.mute} style={{ width: 80, textAlign: 'right' }}>100 g</Txt></Row>
          {rows.map(([a, b, c], i) => <Row key={a} style={[{ paddingVertical: 12 }, line(i)]}><Txt s={15} style={{ flex: 1 }}>{a}</Txt><Txt s={15} w={600} style={{ width: 80, textAlign: 'right' }}>{b}</Txt><Txt s={15} c={C.mute} style={{ width: 80, textAlign: 'right' }}>{c}</Txt></Row>)}
        </View>
        <Txt s={13} c={C.mute}>{`Valeurs moyennes pour la partie comestible. ${x.ml && x.ml !== 1 ? `1 ml = ${fr(x.ml, 2)} g. ` : ''}${x.price === null ? 'Le prix de cet aliment n’est pas renseigné.' : 'Le prix est une estimation.'}`}</Txt>
      </Pad>
    </Screen>
  );
}

export function Recettes() {
  const nav = useNav();
  const { s } = useStore();
  const [q, setQ] = useState('');
  const [m, setM] = useState<string>('Toutes');
  const [fav, setFav] = useState(false);
  const [quick, setQuick] = useState(false);
  const list = RECIPES.filter((r) => matches(r.name, q) && (m === 'Toutes' || r.meals.includes(MEALS.indexOf(m as (typeof MEALS)[number]) as MealIndex)) && (!fav || s.favRecipes.includes(r.id)) && (!quick || r.minutes <= 20));
  const plain = !q && m === 'Toutes' && !fav && !quick, star = recipe('poulet'), st = recipeTotals(star);
  const order = ['salade', 'tajine', 'saumon', 'caprese', 'avoine', 'yaourt', 'omelette', 'poulet'];
  const shown = (plain ? list.filter((r) => r.id !== 'poulet') : list).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  return (
    <Screen tab="n">
      <Nav title="Recettes" right={<IconBtn n="heart" label={fav ? 'Afficher toutes les recettes' : 'Mes favoris'} c={C.main} fill={fav ? C.main : undefined} onPress={() => setFav(!fav)} />} />
      <Pad gap={18}>
        <Search ph="Rechercher une recette" value={q} onChange={setQ} right={<IconBtn n="filter" label={quick ? 'Toutes les durées' : 'Prêtes en 20 minutes ou moins'} bg={quick ? C.main : C.soft} c={quick ? C.white : C.main} s={48} onPress={() => setQuick(!quick)} />} />
        <Chips>{['Toutes', ...MEALS].map((x) => <Chip key={x} on={x === m} onPress={() => setM(x)}>{x}</Chip>)}</Chips>
        {plain ? (
          <Card onPress={() => nav.navigate('Recette', { id: 'poulet' })} label={star.name} style={{ overflow: 'hidden' }}>
            <Photo n="poulet" h={190} pos={['50%', '45%']} />
            <Row between gap={12} style={{ paddingTop: 14, paddingHorizontal: 16, paddingBottom: 16 }}><View style={{ flexShrink: 1 }}><Txt s={13} w={600} c={C.main}>La recette de la semaine</Txt><Txt s={18} w={600} c={C.dark}>{star.name}</Txt><Txt c={C.mute}>{`${fr(st.kcal)} kcal · ${star.minutes} min · ${price(st)}`}</Txt></View><Icon n="next" c={C.main} /></Row>
          </Card>
        ) : null}
        <H2>{quick ? 'Prêts en 20 min ou moins' : fav ? 'Mes favoris' : m === 'Toutes' ? 'Tous les plats' : m}</H2>
        {shown.length ? (
          <View style={{ marginTop: -10 }}><Grid cols={2} gap={12} rowGap={16}>
            {shown.map((r) => { const t = recipeTotals(r); return (
              <Pressable key={r.id} accessibilityRole="button" accessibilityLabel={r.name} onPress={() => nav.navigate('Recette', { id: r.id })} style={{ flex: 1, alignItems: 'center', marginTop: 54, paddingTop: 78, paddingHorizontal: 12, paddingBottom: 14, borderRadius: 16, backgroundColor: C.white, boxShadow: '0px 1px 3px rgba(34, 57, 44, 0.06)' }}>
                <View style={{ position: 'absolute', top: -52, left: 0, right: 0, alignItems: 'center' }}>{r.cut ? <Cut n={r.cut} w={132} h={122} /> : <Photo n={r.photo ?? 'poulet'} w={118} h={118} r={59} />}</View>
                <Txt s={15} lh={20} w={600} c={C.dark} center style={{ minHeight: 40 }}>{r.name}</Txt><Txt s={13} c={C.mute} center style={{ marginTop: 4 }}>{`${fr(t.kcal)} kcal · ${r.minutes} min`}</Txt><Txt w={600} center>{price(t)}</Txt>
              </Pressable>
            ); })}
          </Grid></View>
        ) : <Empty>{fav ? 'Touche le cœur d’une recette pour la garder ici.' : 'Aucune recette ne correspond.'}</Empty>}
      </Pad>
    </Screen>
  );
}

export function Recette() {
  const nav = useNav();
  const r = recipe(useParams<'Recette'>().id);
  const { s, set } = useStore();
  const [n, setN] = useState(2);
  const [tab, setTab] = useState<'Ingrédients' | 'Préparation'>('Ingrédients');
  const [meal, setMeal] = useState(false);
  const t = recipeTotals(r), have = s.pantry[r.id] ?? r.have, miss = r.ingredients.filter((i) => !have.includes(i.food)), fav = s.favRecipes.includes(r.id);
  const label = (i: Recipe['ingredients'][number]) => i.label ?? food(i.food).name;
  const share = () => Share.share({ message: `${r.title}\n${fr(t.kcal)} kcal par portion, ${r.minutes} min.\n\nPour ${n} : ${r.ingredients.map((i) => `${label(i)} ${amount(food(i.food), i.g * n)}`).join(', ')}.` }).catch(() => undefined);
  const buy = () => {
    set((x) => { const names = miss.map((i) => label(i)).filter((y) => !x.extras.some((e) => e.name === y)); return { extras: [...x.extras, ...names.map((y) => ({ id: `r${r.id}${y}`, name: y, checked: false }))] }; });
    nav.navigate('Courses');
  };
  return (
    <Screen bg={C.white} top={C.soft} foot={<Btn onPress={() => setMeal(true)}>Ajouter au journal</Btn>}>
      <View style={{ backgroundColor: C.soft, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, overflow: 'hidden', minHeight: 330 }}>
        {r.cut ? <Cut n={r.cut} w={290} h={290} style={{ position: 'absolute', right: -92, top: 52 }} /> : <Photo n={r.photo ?? 'poulet'} w={290} h={290} r={145} style={{ position: 'absolute', right: -92, top: 52 }} />}
        <Nav right={<><IconBtn n="share" label="Partager la recette" onPress={share} /><IconBtn n="heart" label={fav ? 'Retirer des favoris' : 'Ajouter aux favoris'} c={C.main} fill={fav ? C.main : undefined} onPress={() => set((x) => ({ favRecipes: toggle(x.favRecipes, r.id) }))} /></>} />
        <Col gap={13} style={{ paddingTop: 8, paddingHorizontal: 20, paddingBottom: 22, width: 190 }}>{[[`${fr(t.kcal)} kcal`, 'par portion'], [`${fr(t.prot)} g`, 'protéines'], [`${fr(t.carb)} g`, 'glucides'], [`${fr(t.fat)} g`, 'lipides']].map(([a, b]) => <View key={b}><Txt s={21} lh={26} w={600} c={C.dark}>{a}</Txt><Txt s={13} lh={18} c={C.mute}>{b}</Txt></View>)}</Col>
      </View>
      <Pad t={20}>
        <View><H1>{r.title}</H1><Row gap={8} wrap style={{ marginTop: 12 }}><Tag icon="clock">{`${r.minutes} min`}</Tag>{r.tags.map((x) => <Tag key={x}>{x}</Tag>)}</Row></View>
        <Row between><View style={{ flexShrink: 1 }}><Txt s={17} w={600} c={C.dark}>{`${n} ${n > 1 ? 'portions' : 'portion'}`}</Txt><Txt c={C.mute}>{`${price({ ...t, price: t.price * n })}, soit ${dh(t.price, 1)} chacune`}</Txt></View><Row gap={8}><Mini n="minus" label="Retirer une portion" onPress={() => setN(Math.max(1, n - 1))} /><Mini n="plus" label="Ajouter une portion" onPress={() => setN(Math.min(12, n + 1))} /></Row></Row>
        <Seg s={15} items={['Ingrédients', 'Préparation'] as const} value={tab} onChange={setTab} />
        {tab === 'Ingrédients' ? (
          <Col gap={14}>
            <View>{r.ingredients.map((i, k) => {
              const x = food(i.food), on = have.includes(i.food);
              return (
                <Pressable key={i.food} accessibilityRole="checkbox" accessibilityLabel={`${label(i)} : ${on ? 'en stock' : 'à acheter'}`} accessibilityState={{ checked: on }} onPress={() => set((p) => ({ pantry: { ...p.pantry, [r.id]: toggle(have, i.food) } }))} style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, minHeight: 50 }, line(k)]}>
                  <Thumb n={x.img} letter={label(i)} s={48} k={0.84} /><Fill><Txt s={15} lh={20} w={600}>{label(i)}</Txt><Txt s={13} lh={18} c={C.mute}>{amount(x, i.g * n)}</Txt></Fill>
                  <Txt s={13} w={500} c={on ? C.okText : C.warnText}>{on ? 'En stock' : 'À acheter'}</Txt><View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: on ? C.okSoft : C.warnSoft, alignItems: 'center', justifyContent: 'center' }}><Icon n={on ? 'check' : 'cart'} s={16} c={on ? C.okText : C.warnText} w={on ? 2.4 : 1.8} /></View>
                </Pressable>
              );
            })}</View>
            {miss.length ? <Btn kind="s" s={15} icon="cart" onPress={buy}>{miss.length > 1 ? `Ajouter les ${miss.length} manquants aux courses` : 'Ajouter le manquant aux courses'}</Btn> : null}
          </Col>
        ) : (
          <Col gap={16}>{r.steps.map((x, i) => <Row key={i} gap={14} style={{ alignItems: 'flex-start' }}><View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}><Txt s={15} w={600} c={C.main}>{i + 1}</Txt></View><Fill style={{ paddingTop: 6 }}><Txt s={15}>{x.text}</Txt>{x.imgs ? <Row gap={8} style={{ marginTop: 10 }}>{x.imgs.map((y) => <Thumb key={y} n={y} s={60} />)}</Row> : null}</Fill></Row>)}</Col>
        )}
      </Pad>
      <Sheet open={meal} onClose={() => setMeal(false)} title="Ajouter une portion à…"><View>{MEALS.map((x, i) => <Option key={x} i={i} onPress={() => { set((p) => logItems(p, TODAY, i as MealIndex, [{ kind: 'recipe', ref: r.id, qty: 1 }])); setMeal(false); nav.reset({ index: 0, routes: [{ name: 'Journal' }] }); }}>{`${x} d’aujourd’hui`}</Option>)}</View></Sheet>
    </Screen>
  );
}

const TASTE = 'Avec mes aliments préférés', INBUDGET = 'Dans mon budget du jour';
export function Suggestions() {
  const nav = useNav();
  const { s, set } = useStore();
  const [goal, setGoal] = useState<string | null>(['Perte de poids', 'Prise de masse', 'Maintien'].includes(s.user.goal) ? s.user.goal : 'Maintien');
  const [bud, setBud] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [taste, setTaste] = useState<string | null>(null);
  const [hidden, setHidden] = useState<string[]>([]);
  const t = eaten(s), left = s.settings.kcal - t.kcal, money = s.settings.budget - round1(t.price);
  const over = (x: Totals) => round1(x.price) - money;
  const order = ['salade', 'tajine', 'omelette', 'saumon', 'caprese', 'poulet'];
  // Règles : repas du soir, exclusions, puis objectif, budget, temps et goûts
  const list = order.map(recipe).filter((r) => {
    const x = recipeTotals(r);
    if (!r.meals.includes(3) || hidden.includes(r.id) || r.contains.some((c) => s.excluded.includes(c)) || r.ingredients.some((i) => s.excluded.includes(i.food))) return false;
    if (goal === 'Perte de poids' && x.kcal > 500) return false;
    if (goal === 'Prise de masse' && x.prot < 20) return false;
    if (bud === INBUDGET && over(x) > 0) return false;
    if (time && r.minutes > parseInt(time, 10)) return false;
    return !(taste === TASTE && !r.ingredients.some((i) => s.liked.includes(i.food)));
  }).slice(0, 4);
  return (
    <Screen tab="n">
      <Nav title="Pour ton dîner" right={<IconBtn n="filter" label="Réinitialiser les filtres" c={C.main} onPress={() => { setBud(null); setTime(null); setTaste(null); setHidden([]); }} />} />
      <Pad gap={14}>
        <Row between style={{ paddingVertical: 14, paddingHorizontal: 16, borderRadius: 16, backgroundColor: C.dark }}><View><Txt s={13} c={C.onDark}>Il te reste</Txt><Txt s={20} w={600} c={C.white}>{`${fr(Math.max(0, left))} kcal`}</Txt></View><View><Txt s={13} c={C.onDark} style={{ textAlign: 'right' }}>et dans ton budget</Txt><Txt s={20} w={600} c={C.white} style={{ textAlign: 'right' }}>{dh(Math.max(0, money), 1)}</Txt></View></Row>
        <Chips><Picker label="Objectif" options={['Perte de poids', 'Prise de masse', 'Maintien']} value={goal} onChange={setGoal} /><Picker label="Budget" all="Tous les prix" options={[INBUDGET]} value={bud} onChange={setBud} /><Picker label="Temps" all="Toutes les durées" options={['15 min maximum', '20 min maximum', '30 min maximum']} value={time} onChange={setTime} /><Picker label="Goûts" all="Tous les goûts" options={[TASTE]} value={taste} onChange={setTaste} /></Chips>
        {list.map((r) => {
          const x = recipeTotals(r), o = over(x);
          return (
            <Card key={r.id} style={{ overflow: 'hidden' }}>
              <View style={{ height: 176, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}>{r.cut ? <Cut n={r.cut} w={250} h={160} /> : <Photo n={r.photo ?? 'poulet'} h={176} />}<View style={{ position: 'absolute', left: 14, top: 14 }}><Tag bg={C.white}>{r.tag}</Tag></View></View>
              <Col gap={10} style={{ paddingTop: 14, paddingHorizontal: 16, paddingBottom: 16 }}>
                <View><Row between gap={10} style={{ alignItems: 'baseline' }}><Txt s={17} w={600} c={C.dark}>{r.name}</Txt><Txt s={16} w={600} c={C.dark} style={{ flexShrink: 0 }}>{price(x, 0)}</Txt></Row><Txt c={C.mute}>{`${fr(x.kcal)} kcal · ${r.minutes} min`}</Txt><Txt s={13} c={C.mute}>{`P ${fr(x.prot)} g · G ${fr(x.carb)} g · L ${fr(x.fat)} g`}</Txt></View>
                {o > 0 ? <Row gap={8} style={{ paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12, backgroundColor: C.warnSoft }}><Icon n="warn" s={18} c={C.warnText} /><Txt s={13} w={500} c={C.warnText} style={{ flex: 1 }}>{`Avec ce plat, tu dépasses ton budget du jour de ${dh(o, 1)}.`}</Txt></Row> : null}
                <Row gap={8}><Btn small kind="s" style={{ flex: 1, paddingHorizontal: 10 }} onPress={() => nav.navigate('Recette', { id: r.id })}>Voir la recette</Btn><Btn small style={{ flex: 1, paddingHorizontal: 10 }} onPress={() => { set((p) => setPlan(p, TODAY, 3, [{ kind: 'recipe', ref: r.id, qty: 1 }])); nav.reset({ index: 0, routes: [{ name: 'Programme' }] }); }}>Planifier</Btn><IconBtn n="swap" label="Remplacer cette proposition" c={C.mute} onPress={() => setHidden([...hidden, r.id])} /></Row>
              </Col>
            </Card>
          );
        })}
        {list.length ? null : <Empty>Aucun plat ne correspond. Retire un filtre ou touche l’icône en haut à droite pour tout réafficher.</Empty>}
        <Txt s={13} c={C.mute}>Triées selon ton objectif, ton budget et tes exclusions. Ce ne sont pas des prescriptions médicales.</Txt>
      </Pad>
    </Screen>
  );
}

export function NutritionSemaine() {
  const nav = useNav();
  const { s } = useStore();
  const days = DAYS.map((_, i) => itemsTotals(dayItems(s, i))), avg = (f: (t: Totals) => number) => days.reduce((a, b) => a + f(b), 0) / 7;
  return (
    <Screen tab="n">
      <Nav title="Ma semaine" right={<IconBtn n="cal" label="Ouvrir le programme" c={C.main} onPress={() => nav.navigate('Programme')} />} />
      <Pad gap={12}>
        <Stats items={[[fr(avg((t) => t.kcal)), 'kcal / jour'], [`${fr(avg((t) => t.prot))} g`, 'protéines / jour'], [dh(avg((t) => t.price)), 'par jour']]} />
        <Txt s={13} c={C.mute} style={{ marginTop: -4 }}>Moyennes des repas prévus du 14 au 20 décembre.</Txt>
        {days.map((t, i) => {
          const e = [t.prot * 4, t.carb * 4, t.fat * 9];
          return (
            <Card key={i} gap={12} style={[{ paddingVertical: 14, paddingHorizontal: 16 }, i === TODAY && { outlineWidth: 2, outlineColor: C.main, outlineStyle: 'solid' }]}>
              <Row between><Row gap={8}><Txt s={16} w={600} c={C.dark}>{`${DAYS[i]} ${FIRST_DATE + i}`}</Txt>{i === TODAY ? <Tag>Aujourd’hui</Tag> : null}</Row><Txt s={16} w={600} c={C.dark}>{`${fr(t.kcal)} kcal`}</Txt></Row>
              <Row gap={6}>{s.plan[i].map((m, k) => (m[0] ? <Thumb key={k} n={recipeThumb(m[0])} letter="R" s={50} k={0.84} /> : null))}</Row>
              <Row gap={3} style={{ height: 8 }}>{e.map((x, k) => <View key={k} style={{ flex: Math.max(x, 1), height: 8, borderRadius: 4, backgroundColor: [C.main, C.saffron, C.brick][k] }} />)}</Row>
              <Row between>{([['Protéines', t.prot, C.main], ['Glucides', t.carb, C.saffron], ['Lipides', t.fat, C.brick]] as const).map(([l, v, c]) => <Row key={l} gap={6}><View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: c }} /><Txt s={13}>{`${l} ${fr(v)} g`}</Txt></Row>)}</Row>
            </Card>
          );
        })}
        <Btn icon="cart" onPress={() => nav.navigate('Courses')}>Générer la liste de courses</Btn>
      </Pad>
    </Screen>
  );
}
