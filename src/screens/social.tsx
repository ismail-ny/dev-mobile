import React, { useState } from 'react';
import { Pressable, Share, View } from 'react-native';
import { DISCOVER, type Challenge, type Person, type Post, type Tile } from '../data/community';
import { DAY_SHORT } from '../lib/dates';
import { dh, fr, frAuto, matches } from '../lib/calc';
import { useNav, type RouteName } from '../nav';
import { badges as badgesOf, logStreak, sessionsDone, toggle, uid, useStore, weight, type Notif } from '../store';
import { C } from '../theme';
import type { IconName } from '../icons';
import { SexPick } from './compte';
import { Ask, Avatar, Bar, between, Btn, Card, Chip, Chips, Col, Confirm, Empty, Field, Fill, Grid, H1, H2, Icon, IconBtn, line, Link, Nav, num, Option, Pad, Photo, Row, Screen, Search, Sheet, Stats, Toggle, Txt } from '../ui';

const TABS: [string, RouteName][] = [['Fil', 'Communaute'], ['Découvrir', 'Decouvrir'], ['Amis', 'Amis'], ['Challenges', 'Challenges']];
function Head({ on, onSearch }: { on: string; onSearch: () => void }) {
  const nav = useNav();
  return (
    <View style={{ backgroundColor: C.white }}>
      <Row between style={{ paddingTop: 22, paddingLeft: 20, paddingRight: 12, paddingBottom: 8 }}><H1>Communauté</H1><IconBtn n="search" label="Rechercher" onPress={onSearch} /></Row>
      <View style={{ flexDirection: 'row', gap: 22, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: C.line }}>
        {TABS.map(([t, to]) => <Pressable key={t} accessibilityRole="tab" accessibilityState={{ selected: t === on }} onPress={() => t !== on && nav.replace(to as 'Amis')} style={{ height: 48, justifyContent: 'center', borderBottomWidth: 3, borderBottomColor: t === on ? C.main : 'transparent' }}><Txt s={15} w={600} c={t === on ? C.main : C.mute}>{t}</Txt></Pressable>)}
      </View>
    </View>
  );
}
const useSearch = () => { const [open, setOpen] = useState(false); const [q, setQ] = useState(''); return { q, toggle: () => { setOpen(!open); setQ(''); }, bar: (ph: string) => (open ? <Search ph={ph} value={q} onChange={setQ} /> : null) }; };

const Act = ({ n, t, label, on, onPress }: { n: IconName; t: string; label: string; on?: boolean; onPress: () => void }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 7, height: 44 }}><Icon n={n} s={21} c={on ? C.main : C.mute} fill={on ? C.main : 'none'} /><Txt w={500} c={on ? C.main : C.mute}>{t}</Txt></Pressable>
);
export function Communaute() {
  const { s, set } = useStore();
  const f = useSearch();
  const [write, setWrite] = useState(false);
  const [text, setText] = useState('');
  const [com, setCom] = useState<string | null>(null);
  const [rep, setRep] = useState<string | null>(null);
  const upd = (id: string, fn: (p: Post) => Post) => set((x) => ({ posts: x.posts.map((p) => (p.id === id ? fn(p) : p)) }));
  const list = s.posts.filter((p) => matches(`${p.who} ${p.text}`, f.q));
  return (
    <Screen tab="u" top={C.white} fab="Publier" onFab={() => setWrite(true)}>
      <Head on="Fil" onSearch={f.toggle} />
      <Pad gap={14} t={16} b={96}>
        {f.bar('Rechercher dans le fil')}
        {list.map((p) => (
          <Card key={p.id} style={{ overflow: 'hidden' }}>
            <Row gap={12} style={{ paddingTop: 14, paddingLeft: 16, paddingRight: 6, paddingBottom: 10 }}><Avatar n={p.img} name={p.who} /><Fill><Txt s={15} lh={20} w={600} c={C.dark}>{p.who}</Txt><Txt s={13} lh={18} c={C.mute}>{p.when}</Txt></Fill><IconBtn n="more" label="Options de la publication" c={C.mute} onPress={() => setRep(p.id)} /></Row>
            {p.reported ? <Txt c={C.mute} style={{ paddingHorizontal: 16, paddingBottom: 16 }}>Publication signalée et masquée. Un modérateur va la vérifier.</Txt> : (
              <>
                <Txt s={15} style={{ paddingHorizontal: 16, paddingBottom: 12 }}>{p.text}</Txt>
                {p.stats ? <Row gap={8} style={{ paddingHorizontal: 16, paddingBottom: 12 }}>{p.stats.map(([v, l]) => <View key={l} style={{ flex: 1, paddingVertical: 10, paddingHorizontal: 6, borderRadius: 12, backgroundColor: C.soft }}><Txt s={17} lh={22} w={600} c={C.dark} center>{v}</Txt><Txt s={12} lh={16} c={C.mute} center>{l}</Txt></View>)}</Row> : null}
                {p.photo ? <Photo n={p.photo} h={216} pos={p.pos} /> : null}
                <Row gap={22} style={{ paddingVertical: 4, paddingHorizontal: 16 }}><Act n="heart" t={String(p.likes)} on={p.liked} label={`J’aime, ${p.likes}`} onPress={() => upd(p.id, (x) => ({ ...x, liked: !x.liked, likes: x.likes + (x.liked ? -1 : 1) }))} /><Act n="msg" t={String(p.comments)} label={`Commenter, ${p.comments}`} onPress={() => setCom(p.id)} /><View style={{ marginLeft: 'auto' }}><Act n="flag" t="Signaler" label="Signaler la publication" onPress={() => setRep(p.id)} /></View></Row>
                {p.shown.map((c, i) => <Row key={i} gap={10} style={[{ alignItems: 'flex-start', paddingTop: 12, paddingHorizontal: 16, paddingBottom: 14 }, line(1)]}><Avatar name={c.who} s={34} border={C.soft} /><Txt style={{ flex: 1, paddingTop: 6 }}><Txt w={600}>{c.me ? s.user.name.split(' ')[0] : c.who}</Txt>{` ${c.text}`}</Txt></Row>)}
              </>
            )}
          </Card>
        ))}
        {list.length ? null : <Empty>Aucune publication trouvée.</Empty>}
        <Txt s={13} c={C.mute} center>Les photos sont publiées avec l’accord de leurs auteurs et vérifiées par la modération.</Txt>
      </Pad>
      <Sheet open={write} onClose={() => setWrite(false)} title="Publier">
        <Field label="Ton message" value={text} onChangeText={setText} autoFocus placeholder="Raconte ta séance ou ton repas" />
        <Txt s={13} c={C.mute}>Dans cette version, ton message reste sur ton téléphone. L’envoi aux autres membres demande le serveur.</Txt>
        <Btn off={!text.trim()} onPress={() => { set((x) => ({ posts: [{ id: uid(), who: x.user.name, when: 'À l’instant', text: text.trim(), likes: 0, liked: false, comments: 0, shown: [] }, ...x.posts] })); setText(''); setWrite(false); }}>Publier</Btn>
      </Sheet>
      <Ask open={!!com} onClose={() => setCom(null)} title="Commenter" label="Ton commentaire" cta="Envoyer" onOk={(v) => { if (com) upd(com, (x) => ({ ...x, comments: x.comments + 1, shown: [...x.shown, { who: s.user.name, text: v, me: true }] })); }} />
      <Sheet open={!!rep} onClose={() => setRep(null)} title="Signaler cette publication">
        <View>{['Propos insultants', 'Image sans accord', 'Conseil dangereux', 'Publicité'].map((x, i) => <Option key={x} i={i} onPress={() => { if (rep) upd(rep, (y) => ({ ...y, reported: true })); setRep(null); }}>{x}</Option>)}</View>
      </Sheet>
    </Screen>
  );
}

export function Decouvrir() {
  const { s, set } = useStore();
  const f = useSearch();
  const [k, setK] = useState<string>('Tout');
  const list = DISCOVER.filter((t) => (k === 'Tout' || t.kind === k) && matches(`${t.title} ${t.who}`, f.q));
  const cols: Tile[][] = k === 'Tout' && !f.q ? [list.filter((t) => t.col === 0), list.filter((t) => t.col === 1)] : [list.filter((_, i) => i % 2 === 0), list.filter((_, i) => i % 2 === 1)];
  return (
    <Screen tab="u" top={C.white}>
      <Head on="Découvrir" onSearch={f.toggle} />
      <Pad t={16}>
        {f.bar('Rechercher une photo')}
        <Chips>{['Tout', 'Recettes', 'Séances', 'Courses à pied'].map((x) => <Chip key={x} on={x === k} onPress={() => setK(x)}>{x}</Chip>)}</Chips>
        <Row gap={12} style={{ alignItems: 'flex-start' }}>{cols.map((c, i) => <View key={i} style={{ flex: 1, gap: 12 }}>{c.map((t) => { const on = s.tileLikes.includes(t.id); return (
          <Card key={t.id} style={{ overflow: 'hidden' }}><Photo n={t.img} h={t.h} pos={t.pos} /><View style={{ paddingTop: 10, paddingHorizontal: 12, paddingBottom: 12 }}><Txt lh={19} w={600} c={C.dark}>{t.title}</Txt><Row between style={{ marginTop: 4 }}><Txt s={13} c={C.mute}>{t.who}</Txt><Pressable accessibilityRole="button" accessibilityLabel={`J’aime, ${t.likes + (on ? 1 : 0)}`} hitSlop={12} onPress={() => set((x) => ({ tileLikes: toggle(x.tileLikes, t.id) }))}><Row gap={4}><Icon n="heart" s={15} c={on ? C.main : C.mute} fill={on ? C.main : 'none'} /><Txt s={13} c={C.mute}>{t.likes + (on ? 1 : 0)}</Txt></Row></Pressable></Row></View></Card>
        ); })}</View>)}</Row>
        {list.length ? null : <Empty>Rien ne correspond.</Empty>}
      </Pad>
    </Screen>
  );
}

export function Amis() {
  const { s, set } = useStore();
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState<Person | null>(null);
  const go = (id: string, state: Person['state']) => set((x) => ({ people: x.people.map((p) => (p.id === id ? { ...p, state } : p)) }));
  const by = (...st: Person['state'][]) => s.people.filter((p) => st.includes(p.state) && matches(p.name, q));
  const req = by('request'), fr1 = by('friend'), sug = by('suggestion', 'following');
  const row = (p: Person, i: number, right: React.ReactNode) => <Row key={p.id} gap={12} style={[{ paddingVertical: 11 }, line(i)]}><Avatar n={p.img} name={p.name} s={48} /><Fill><Txt s={15} lh={20} w={600} c={C.dark}>{p.name}</Txt><Txt s={13} lh={18} c={C.mute}>{p.sub}</Txt></Fill>{right}</Row>;
  const box = { paddingTop: 14, paddingHorizontal: 16, paddingBottom: 6 };
  return (
    <Screen tab="u" top={C.white}>
      <Head on="Amis" onSearch={() => setQ('')} />
      <Pad gap={14} t={16}>
        <Search ph="Rechercher une personne" value={q} onChange={setQ} />
        {req.length ? <Card style={box}><H2>{req.length > 1 ? 'Demandes reçues' : 'Demande reçue'}</H2>{req.map((p, i) => row(p, i, <><Btn small s={14} style={{ paddingHorizontal: 16 }} onPress={() => go(p.id, 'friend')}>Accepter</Btn><IconBtn n="x" label="Refuser la demande" c={C.mute} style={{ marginRight: -10 }} onPress={() => go(p.id, 'refused')} /></>))}</Card> : null}
        {fr1.length ? <Card style={box}><H2>Mes amis cette semaine</H2>{fr1.map((p, i) => row(p, i, <IconBtn n="msg" label={`Écrire à ${p.name}`} c={C.main} onPress={() => setMsg(p)} />))}</Card> : null}
        {sug.length ? <Card style={box}><H2>Tu les connais peut-être</H2>{sug.map((p, i) => row(p, i, <Btn small kind={p.state === 'following' ? 'o' : 's'} s={14} style={{ paddingHorizontal: 16 }} onPress={() => go(p.id, p.state === 'following' ? 'suggestion' : 'following')}>{p.state === 'following' ? 'Suivi' : 'Suivre'}</Btn>))}</Card> : null}
        {req.length + fr1.length + sug.length ? null : <Empty>Personne ne correspond.</Empty>}
        <Txt s={13} c={C.mute} center>La ville n’apparaît que si la personne l’a rendue visible.</Txt>
      </Pad>
      <Sheet open={!!msg} onClose={() => setMsg(null)} title={msg ? `Écrire à ${msg.name}` : ''}><Txt s={15}>La messagerie demande le serveur FitTrack. Elle sera active quand l’API sera branchée.</Txt><Btn kind="o" onPress={() => setMsg(null)}>Fermer</Btn></Sheet>
    </Screen>
  );
}

export function Challenges() {
  const { s, set } = useStore();
  const f = useSearch();
  const [open, setOpen] = useState<string | null>(null);
  const [leave, setLeave] = useState<string | null>(null);
  const upd = (id: string, p: Partial<Challenge>) => set((x) => ({ challenges: x.challenges.map((c) => (c.id === id ? { ...c, ...p } : c)) }));
  const list = s.challenges.filter((c) => matches(c.name, f.q)), on = list.filter((c) => c.joined && c.value < c.max), off = list.filter((c) => !c.joined);
  const cur = s.challenges.find((c) => c.id === open);
  const badges = badgesOf(s), TINT = { dumb: [C.dark, C.white], drop: [C.main, C.white], fork: [C.soft, C.main], flag: [C.saffron, C.dark] };
  return (
    <Screen tab="u" top={C.white}>
      <Head on="Challenges" onSearch={f.toggle} />
      <Pad gap={16} t={18}>
        {f.bar('Rechercher un challenge')}
        <H2>En cours</H2>
        <Col gap={12}>{on.length ? on.map((c) => (
          <Card key={c.id} gap={12} style={{ padding: 14 }}>
            <Row gap={14}><Photo n={c.img} w={76} h={76} r={10} pos={c.pos} /><Fill><Txt s={17} lh={22} w={600} c={C.dark}>{c.name}</Txt><Txt lh={20}>{c.rule}</Txt><Txt s={13} lh={18} c={C.mute}>{c.dates}</Txt></Fill></Row>
            <Col gap={6}><Bar v={(c.value / c.max) * 100} h={8} /><Row between><Txt w={500}>{`${c.value} ${c.unit} sur ${c.max}`}</Txt><Txt s={13} c={C.mute}>{`Badge « ${c.badge} »`}</Txt></Row></Col>
            <Row between style={[{ paddingTop: 4, marginBottom: -6 }, line(1)]}><Link onPress={() => setOpen(c.id)} style={{ height: 44, justifyContent: 'center' }}>Voir le détail</Link><Link w={400} c={C.mute} onPress={() => setLeave(c.id)} style={{ height: 44, justifyContent: 'center' }}>Quitter</Link></Row>
          </Card>
        )) : <Card style={{ padding: 16 }}><Txt s={15} c={C.mute}>Aucun challenge en cours. Rejoins-en un ci-dessous.</Txt></Card>}</Col>
        {off.length ? <><H2>À rejoindre</H2><Col gap={10}>{off.map((c) => <Card key={c.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12 }}><Photo n={c.img} w={64} h={64} r={10} pos={c.pos} /><Fill><Txt s={15} lh={20} w={600} c={C.dark}>{c.name}</Txt><Txt s={13} lh={18} c={C.mute}>{c.teaser}</Txt></Fill><Btn small kind="s" s={14} style={{ paddingHorizontal: 14 }} onPress={() => upd(c.id, { joined: true })}>Rejoindre</Btn></Card>)}</Col></> : null}
        <Col gap={10}><H2>Badges obtenus</H2>{badges.length ? null : <Txt s={15} c={C.mute}>Aucun badge pour l’instant. Termine un challenge ou dix séances pour gagner le premier.</Txt>}<Grid cols={3}>{badges.map((b) => <Card key={b.name} style={{ flex: 1, alignItems: 'center', gap: 8, paddingVertical: 14, paddingHorizontal: 6 }}><View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: TINT[b.icon][0], alignItems: 'center', justifyContent: 'center' }}><Icon n={b.icon} s={24} c={TINT[b.icon][1]} /></View><Txt s={13} lh={17} w={500} center>{b.name}</Txt></Card>)}</Grid></Col>
      </Pad>
      <Sheet open={!!cur} onClose={() => setOpen(null)} title={cur?.name ?? ''}>
        {cur ? <><Txt s={15}>{`${cur.rule}. ${cur.dates}.`}</Txt><Bar v={(cur.value / cur.max) * 100} h={8} /><Txt w={500}>{`${cur.value} ${cur.unit} sur ${cur.max}`}</Txt><Btn onPress={() => { const v = Math.min(cur.max, cur.value + cur.step); upd(cur.id, { value: v }); if (v >= cur.max) setOpen(null); }}>{`Ajouter ${cur.step} ${cur.step > 1 ? cur.unit : cur.unit.replace(/s$/, '')}`}</Btn>{cur.value > 0 ? <Btn kind="o" onPress={() => upd(cur.id, { value: Math.max(0, cur.value - cur.step) })}>Corriger</Btn> : null}</> : null}
      </Sheet>
      <Confirm open={!!leave} onClose={() => setLeave(null)} title="Quitter ce challenge ?" text="Ta progression sur ce challenge sera effacée." cta="Quitter le challenge" red onOk={() => { if (leave) upd(leave, { joined: false, value: 0 }); }} />
    </Screen>
  );
}

const Line = ({ icon, t, v, onPress, i }: { icon?: IconName; t: string; v?: string; onPress: () => void; i: number }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={v ? `${t} : ${v}` : t} onPress={onPress} style={[{ flexDirection: 'row', alignItems: 'center', gap: icon ? 14 : 8, minHeight: 52 }, line(i)]}>{icon ? <Icon n={icon} s={21} c={C.main} /> : null}<Txt s={15} w={500} style={{ flex: 1 }}>{t}</Txt>{v ? <Txt s={icon ? 14 : 15} c={C.mute}>{v}</Txt> : null}<Icon n="next" s={17} c={C.chevron} /></Pressable>
);
const box = { paddingVertical: 4, paddingHorizontal: 16 };
export function Profil() {
  const nav = useNav();
  const { s, set, close } = useStore();
  const [edit, setEdit] = useState(false);
  const [err, setErr] = useState('');
  const now = () => ({ name: s.user.name, age: String(s.user.age), sex: s.user.sex, height: String(s.user.height) });
  const [f, setF] = useState(now);
  const n = s.challenges.filter((c) => c.joined && c.value < c.max).length, friends = s.people.filter((p) => p.state === 'friend').length;
  const badges = badgesOf(s).length, streak = logStreak(s), st = s.settings;
  const ok = f.name.trim().length > 1 && between(13, 110)(f.age) === null && between(100, 230)(f.height) === null;
  return (
    <Screen tab="u" top={C.dark} light>
      <View><View style={{ height: 250, paddingBottom: 40, backgroundColor: C.dark, alignItems: 'center', justifyContent: 'center' }}><Avatar name={s.user.name} s={120} /></View><Row gap={8} style={{ position: 'absolute', right: 12, top: 14 }}><IconBtn n="edit" label="Modifier le profil" bg={C.white} onPress={() => { setF(now()); setEdit(true); }} /><IconBtn n="gear" label="Réglages" bg={C.white} onPress={() => nav.navigate('Reglages')} /></Row></View>
      <Pad gap={16} t={0}>
        <Card gap={14} style={{ padding: 18, marginTop: -58 }}>
          <View style={{ alignItems: 'center' }}><H1>{s.user.name}</H1><Txt c={C.mute} center>{`Niveau ${s.user.level} · ${s.user.goal.toLowerCase()}`}</Txt></View>
          <Row style={[{ paddingTop: 14 }, line(1)]}>{[[`${s.user.age} ans`, 'âge'], [`${s.user.height} cm`, 'taille'], [`${fr(weight(s), 1)} kg`, 'poids']].map(([a, b]) => <View key={b} style={{ flex: 1 }}><Txt s={19} w={600} c={C.dark} center>{a}</Txt><Txt s={13} c={C.mute} center>{b}</Txt></View>)}</Row>
        </Card>
        <Stats bg={C.soft} items={[[String(sessionsDone(s)), 'séances'], [String(badges), 'badges'], [String(streak), streak > 1 ? 'jours de suite' : 'jour de suite']]} />
        <Card style={box}>
          <Line i={0} icon="target" t="Objectif" v={`${frAuto(s.user.target, 1)} kg`} onPress={() => nav.navigate('Objectif')} /><Line i={1} icon="dumb" t="Entraînement" v={`${st.days.length} j / semaine`} onPress={() => nav.navigate('Entrainement')} /><Line i={1} icon="heart" t="Santé et mesures" onPress={() => nav.navigate('Sante')} /><Line i={1} icon="fork" t="Aliments aimés" v={String(s.liked.length)} onPress={() => nav.navigate('Preferences')} /><Line i={1} icon="warn" t="Exclusions et allergies" v={String(s.excluded.length + s.excludedMore.length)} onPress={() => nav.navigate('Exclusions')} />
          <Line i={1} icon="cart" t="Budget alimentaire" v={`${dh(s.settings.budget)} / jour`} onPress={() => nav.navigate('Budget')} /><Line i={1} icon="flag" t="Challenges" v={`${n} en cours`} onPress={() => nav.navigate('Challenges')} /><Line i={1} icon="people" t="Communauté" v={`${friends} ${friends > 1 ? 'amis' : 'ami'}`} onPress={() => nav.navigate('Communaute')} /><Line i={1} icon="gear" t="Réglages" onPress={() => nav.navigate('Reglages')} />
        </Card>
        <Btn kind="o" onPress={() => { close().catch(() => setErr('Tes données n’ont pas pu être enregistrées. Tu restes connecté : réessaie.')); }}>Se déconnecter</Btn>
        {err ? <Txt c={C.red} center>{err}</Txt> : null}
      </Pad>
      <Sheet open={edit} onClose={() => setEdit(false)} title="Modifier le profil">
        <Field label="Nom complet" value={f.name} onChangeText={(v) => setF({ ...f, name: v })} /><Field label="Âge" value={f.age} keyboardType="number-pad" onChangeText={(v) => setF({ ...f, age: v })} />
        <Field label="Taille en cm" value={f.height} keyboardType="number-pad" onChangeText={(v) => setF({ ...f, height: v })} /><SexPick value={f.sex} onChange={(sex) => setF({ ...f, sex })} />
        <Btn off={!ok} onPress={() => { set((x) => ({ user: { ...x.user, name: f.name.trim(), age: Math.round(num(f.age)), sex: f.sex, height: Math.round(num(f.height)) } })); setEdit(false); }}>Enregistrer</Btn>
      </Sheet>
    </Screen>
  );
}

const NOTIFS: [Notif, string][] = [['seance', 'Rappels de séance'], ['eau', 'Hydratation'], ['repas', 'Repas'], ['bilan', 'Bilan hebdomadaire'], ['social', 'Commentaires et j’aime']];
type Edit = { t: string; l: string; v: string; ok: (v: string) => void; check: (v: string) => string | null; num?: boolean };
export function Reglages() {
  const nav = useNav();
  const { s, set, wipe: wipeAccount } = useStore();
  const [e, setE] = useState<Edit | null>(null);
  const [info, setInfo] = useState<'units' | 'help' | 'priv' | null>(null);
  const [del, setDel] = useState(false);
  const [err, setErr] = useState('');
  const st = s.settings, upd = (p: Partial<typeof st>) => set((x) => ({ settings: { ...x.settings, ...p } }));
  const ask = (t: string, l: string, v: number, a: number, b: number, ok: (n: number) => void) => setE({ t, l, v: String(v).replace('.', ','), check: between(a, b), ok: (x) => ok(Math.round(num(x))), num: true });
  const wipe = () => { wipeAccount().catch(() => setErr('La suppression n’a pas abouti. Réessaie.')); };
  return (
    <Screen tab="u">
      <Nav title="Réglages" />
      <Pad>
        <Col gap={8}><H2>Mesures</H2><Card style={box}>
          <Line i={0} t="Unités" v="kg, cm, litres" onPress={() => setInfo('units')} /><Line i={1} t="Taille" v={`${s.user.height} cm`} onPress={() => ask('Taille', 'Taille en cm', s.user.height, 100, 230, (n) => set((x) => ({ user: { ...x.user, height: n } })))} />
          <Line i={1} t="Objectif de calories" v={`${fr(st.kcal)} kcal${st.kcalManual ? '' : ' · auto'}`} onPress={() => ask('Objectif de calories', 'Calories par jour', st.kcal, 1200, 5000, (n) => upd({ kcal: n, kcalManual: true }))} />{st.kcalManual ? <Line i={1} t="Revenir au calcul automatique" onPress={() => upd({ kcalManual: false })} /> : null}<Line i={1} t="Objectif d’eau" v={`${st.glasses} verres`} onPress={() => ask('Objectif d’eau', 'Verres de 250 ml par jour', st.glasses, 4, 16, (n) => upd({ glasses: n }))} /><Line i={1} t="Objectif de sommeil" v={`${st.sleep} h`} onPress={() => ask('Objectif de sommeil', 'Heures par nuit', st.sleep, 5, 12, (n) => upd({ sleep: n }))} />
          <Line i={1} t="Budget par jour" v={dh(st.budget)} onPress={() => ask('Budget par jour', 'Montant en DH', st.budget, 5, 2000, (n) => upd({ budget: n }))} />
        </Card></Col>
        <Col gap={8}><H2>Entraînement</H2><Card style={box}>
          <Line i={0} t="Jours" v={st.days.length ? st.days.map((d) => DAY_SHORT[d]).join(', ') : 'aucun'} onPress={() => nav.navigate('Entrainement')} /><Line i={1} t="Heure" v={st.time} onPress={() => nav.navigate('Entrainement')} /><Line i={1} t="Matériel" v={st.gear.length ? st.gear.join(', ') : 'aucun'} onPress={() => nav.navigate('Entrainement')} />
        </Card></Col>
        <Col gap={8}><H2>Notifications</H2><Card style={box}>{NOTIFS.map(([k, t], i) => <Row key={k} between style={[{ minHeight: 50 }, line(i)]}><Txt s={15} style={{ flex: 1 }}>{t}</Txt><Toggle on={st.notif[k]} label={t} onPress={() => upd({ notif: { ...st.notif, [k]: !st.notif[k] } })} /></Row>)}</Card></Col>
        <Col gap={8}><H2>Confidentialité et compte</H2><Card style={box}><Line i={0} icon="lock" t="Consentements et visibilité" v={st.visibility} onPress={() => setInfo('priv')} /><Line i={1} icon="out" t="Exporter mes données" onPress={() => { Share.share({ message: JSON.stringify(s, null, 2) }).catch(() => undefined); }} /><Line i={1} icon="help" t="Aide et contact" onPress={() => setInfo('help')} /></Card></Col>
        <Link s={15} w={500} c={C.red} onPress={() => setDel(true)} style={{ alignSelf: 'center', padding: 12 }}>Supprimer mon compte</Link>
        {err ? <Txt c={C.red} center>{err}</Txt> : null}
      </Pad>
      <Ask open={!!e} onClose={() => setE(null)} title={e?.t ?? ''} label={e?.l ?? ''} initial={e?.v} numeric={e?.num} check={e?.check} onOk={(v) => e?.ok(v)} />
      <Sheet open={info !== null} onClose={() => setInfo(null)} title={info === 'units' ? 'Unités' : info === 'help' ? 'Aide et contact' : 'Qui voit mes activités ?'}>
        {info === 'priv' ? <><View>{(['Privé', 'Amis'] as const).map((x, i) => <Option key={x} i={i} on={st.visibility === x} onPress={() => { upd({ visibility: x }); setInfo(null); }}>{x === 'Privé' ? 'Moi seulement' : 'Mes amis'}</Option>)}</View><Txt s={13} c={C.mute}>Ton poids, tes mensurations et ton sommeil restent toujours privés.</Txt></> : <Txt s={15}>{info === 'units' ? 'FitTrack utilise les kilogrammes, les centimètres et les litres. 1 verre = 250 ml.' : 'L’adresse de contact sera ajoutée par le responsable du projet avant la mise en ligne.'}</Txt>}
      </Sheet>
      <Confirm open={del} onClose={() => setDel(false)} title="Supprimer mon compte ?" text="Ton compte, tes mesures, ton journal et tes séances seront effacés de ce téléphone. Les autres comptes ne changent pas. Cette action est définitive." cta="Supprimer définitivement" red onOk={wipe} />
    </Screen>
  );
}
