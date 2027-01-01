import { useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { FORM_DEMO } from '../data/demo';
import type { ImgName } from '../images';
import { login, register, validEmail, validPassword } from '../lib/auth';
import { useNav, useParams } from '../nav';
import { toggle, useStore } from '../store';
import { C } from '../theme';
import { Ask, Btn, Check, Col, Cut, Field, Fill, Grid, H1, H2, Icon, Link, Nav, Note, Pad, Photo, Radio, Row, Screen, Sheet, Steps, Tag, Txt } from '../ui';

const Logo = () => (
  <Svg width={30} height={30} viewBox="0 0 30 30"><Rect width={30} height={30} rx={8} fill={C.main} /><Path d="M9 22V9h12M9 15.5h5l2.5 3.500L22 13" fill="none" stroke={C.white} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></Svg>
);

export function Bienvenue() {
  const nav = useNav();
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <StatusBar style="dark" />
      <View style={{ flex: 1, overflow: 'hidden' }}><Photo n="hero" h={548} pos={['50%', '24%']} style={{ height: '100%', minHeight: 300 }} /></View>
      <View style={{ marginTop: -32, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: C.white, paddingHorizontal: 24, paddingTop: 26, paddingBottom: Math.max(26, bottom + 8) }}>
        <Row gap={10}><Logo /><Txt s={20} w={700} ls={-0.02} c={C.dark}>FitTrack</Txt></Row>
        <Txt role="header" s={30} lh={36} w={600} ls={-0.025} c={C.dark} style={{ marginTop: 18 }}>{'Entraîne-toi.\nMange bien. Progresse.'}</Txt>
        <Txt s={15} lh={22} c={C.mute} style={{ marginTop: 10 }}>Tes séances, tes repas et ton budget au même endroit.</Txt>
        <Btn onPress={() => nav.navigate('Inscription')} style={{ marginTop: 18, minHeight: 52, borderRadius: 26 }}>Commencer</Btn>
        <Row style={{ marginTop: 14, justifyContent: 'center' }}><Txt s={15} c={C.mute}>{'Déjà inscrit ? '}</Txt><Link s={15} onPress={() => nav.navigate('Connexion')}>Se connecter</Link></Row>
      </View>
    </View>
  );
}

const TERMS = {
  cgu: { t: 'Conditions d’utilisation', x: 'Texte à fournir par le responsable du projet avant la mise en ligne. FitTrack donne des repères généraux : ce n’est ni un avis médical ni une prescription.' },
  conf: { t: 'Politique de confidentialité', x: 'Texte à fournir par le responsable du projet avant la mise en ligne. Dans cette version, tes données restent sur ce téléphone et tes mesures sont privées par défaut.' },
};
export function Inscription() {
  const nav = useNav();
  const { set } = useStore();
  const [f, setF] = useState({ name: FORM_DEMO.name, email: FORM_DEMO.email, p1: FORM_DEMO.password, p2: FORM_DEMO.password });
  const [err, setErr] = useState<Record<string, string>>({});
  const [ok, setOk] = useState(true);
  const [busy, setBusy] = useState(false);
  const [doc, setDoc] = useState<keyof typeof TERMS | null>(null);
  const upd = (k: keyof typeof f) => (v: string) => { setF({ ...f, [k]: v }); setErr({}); };
  const submit = async () => {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 2) e.name = 'Écris ton nom complet.';
    if (!validEmail(f.email)) e.email = 'Cet e-mail n’est pas valide.';
    if (!validPassword(f.p1)) e.p1 = '8 caractères minimum, dont un chiffre.';
    if (f.p1 !== f.p2) e.p2 = 'Les deux mots de passe sont différents.';
    if (!ok) e.ok = 'Accepte les conditions pour continuer.';
    if (Object.keys(e).length) return setErr(e);
    setBusy(true);
    try {
      if ((await register(f.name, f.email, f.p1)) === 'exists') return setErr({ email: 'Un compte existe déjà avec cet e-mail.' });
      set((s) => ({ signedIn: true, user: { ...s.user, name: f.name.trim() } }));
      nav.navigate('Objectif');
    } catch { setErr({ ok: 'Le compte n’a pas pu être enregistré. Réessaie.' }); } finally { setBusy(false); }
  };
  return (
    <Screen bg={C.white}>
      <Nav />
      <Pad gap={22} t={0} b={20}>
        <H1 sub="Deux minutes suffisent. Tu pourras tout modifier ensuite.">Crée ton compte</H1>
        <Col gap={16}>
          <Field label="Nom complet" value={f.name} onChangeText={upd('name')} error={err.name} autoComplete="name" />
          <Field label="E-mail" value={f.email} onChangeText={upd('email')} error={err.email} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
          <Col gap={6}><Field label="Mot de passe" secret value={f.p1} onChangeText={upd('p1')} error={err.p1} autoCapitalize="none" autoComplete="new-password" />{err.p1 ? null : <Txt s={13} c={C.mute}>8 caractères minimum, dont un chiffre.</Txt>}</Col>
          <Field label="Confirmer le mot de passe" secret value={f.p2} onChangeText={upd('p2')} error={err.p2} autoCapitalize="none" autoComplete="new-password" />
        </Col>
        <Col gap={6}>
          <Row gap={12} style={{ alignItems: 'flex-start' }}>
            <Check s={22} tint={C.main} on={ok} onPress={() => setOk(!ok)} label="J’accepte les conditions d’utilisation et la politique de confidentialité" />
            <Fill><Txt lh={20}>J’accepte les <Txt lh={20} c={C.main} style={{ textDecorationLine: 'underline' }} onPress={() => setDoc('cgu')}>conditions d’utilisation</Txt> et la <Txt lh={20} c={C.main} style={{ textDecorationLine: 'underline' }} onPress={() => setDoc('conf')}>politique de confidentialité</Txt>.</Txt></Fill>
          </Row>
          {err.ok ? <Txt s={13} c={C.red}>{err.ok}</Txt> : null}
        </Col>
        <Note icon="lock" bg={C.soft} c={C.dark}>Tes mesures et données de santé restent privées par défaut.</Note>
      </Pad>
      <Pad gap={14} t={0} b={28} style={{ marginTop: 'auto' }}>
        <Btn onPress={submit} off={busy}>{busy ? 'Un instant…' : 'S’inscrire'}</Btn>
        <Row style={{ justifyContent: 'center' }}><Txt s={15} c={C.mute}>{'Déjà un compte ? '}</Txt><Link s={15} onPress={() => nav.navigate('Connexion')}>Se connecter</Link></Row>
      </Pad>
      <Sheet open={!!doc} onClose={() => setDoc(null)} title={doc ? TERMS[doc].t : ''}><Txt s={15}>{doc ? TERMS[doc].x : ''}</Txt></Sheet>
    </Screen>
  );
}

export function Connexion() {
  const nav = useNav();
  const { set } = useStore();
  const [email, setEmail] = useState(FORM_DEMO.email);
  const [pw, setPw] = useState('');
  const [bad, setBad] = useState(false);
  const [busy, setBusy] = useState(false);
  const [help, setHelp] = useState(false);
  const submit = async () => {
    setBusy(true);
    try {
      const a = await login(email, pw);
      if (!a) return setBad(true);
      set((s) => ({ signedIn: true, user: { ...s.user, name: a.name } }));
      nav.reset({ index: 0, routes: [{ name: 'Accueil' }] });
    } catch { setBad(true); } finally { setBusy(false); }
  };
  return (
    <Screen bg={C.white}>
      <Nav />
      <Pad gap={22} t={0} b={20}>
        <H1>Content de te revoir</H1>
        <Col gap={16}>
          <Field label="E-mail" value={email} onChangeText={(v) => { setEmail(v); setBad(false); }} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
          <Col gap={6}>
            <Field label="Mot de passe" secret value={pw} onChangeText={(v) => { setPw(v); setBad(false); }} autoCapitalize="none" autoComplete="password" onSubmitEditing={submit} />
            {bad ? <Row gap={8}><Icon n="warn" s={18} c={C.red} /><Txt c={C.red}>E-mail ou mot de passe incorrect.</Txt></Row> : null}
          </Col>
        </Col>
        <Link s={15} w={500} onPress={() => setHelp(true)} style={{ alignSelf: 'flex-start' }}>Mot de passe oublié ?</Link>
        <Btn onPress={submit} off={busy}>{busy ? 'Un instant…' : 'Se connecter'}</Btn>
      </Pad>
      <Row style={{ marginTop: 'auto', paddingBottom: 28, justifyContent: 'center' }}><Txt s={15} c={C.mute}>{'Pas encore de compte ? '}</Txt><Link s={15} onPress={() => nav.navigate('Inscription')}>S’inscrire</Link></Row>
      <Sheet open={help} onClose={() => setHelp(false)} title="Mot de passe oublié"><Txt s={15}>L’envoi d’un e-mail de réinitialisation demande le serveur FitTrack. Il sera actif quand l’API sera branchée.</Txt><Btn kind="o" onPress={() => setHelp(false)}>Fermer</Btn></Sheet>
    </Screen>
  );
}

const GOALS: { t: string; s: string; n: ImgName; pos: [string, string] }[] = [
  { t: 'Perte de poids', s: 'Cardio et repas plus légers', n: 'course', pos: ['60%', '50%'] },
  { t: 'Prise de masse', s: 'Charges lourdes, plus de calories', n: 'bench', pos: ['75%', '40%'] },
  { t: 'Maintien', s: 'Garder le poids et la force', n: 'rowing', pos: ['60%', '30%'] },
  { t: 'Condition physique', s: 'Souffle, mobilité, renforcement', n: 'pompes', pos: ['50%', '50%'] },
];
export function Objectif() {
  const nav = useNav();
  const edit = useParams<'Objectif'>()?.edit;
  const { s, set } = useStore();
  const [ask, setAsk] = useState(false);
  return (
    <Screen bg={C.white}>
      <Nav />
      {edit ? null : <Steps i={1} n={3} />}
      <Pad gap={22} t={0} b={20}>
        <H1 sub="Un seul choix. Tu pourras en changer dans ton profil.">Quel est ton objectif ?</H1>
        <Col gap={10}>
          {GOALS.map((g) => {
            const on = s.user.goal === g.t;
            return (
              <Pressable key={g.t} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={g.t} onPress={() => set((x) => ({ user: { ...x.user, goal: g.t } }))}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10, paddingLeft: 10, paddingRight: 16, borderRadius: 14, backgroundColor: on ? C.soft : C.white, borderWidth: on ? 2 : 1, borderColor: on ? C.main : C.border, margin: on ? 0 : 1 }}>
                <Photo n={g.n} w={84} h={84} r={10} pos={g.pos} />
                <Fill><Txt s={16} lh={22} w={600} c={C.dark}>{g.t}</Txt><Txt lh={19} c={C.mute} style={{ marginTop: 2 }}>{g.s}</Txt></Fill>
                <Radio on={on} />
              </Pressable>
            );
          })}
        </Col>
        {edit ? <Btn kind="s" icon="scale" onPress={() => setAsk(true)}>{`Poids visé : ${s.user.target} kg`}</Btn> : null}
      </Pad>
      <Pad t={0} b={28} style={{ marginTop: 'auto' }}><Btn onPress={() => (edit ? nav.goBack() : nav.navigate('Preferences'))}>{edit ? 'Enregistrer' : 'Suivant'}</Btn></Pad>
      <Ask open={ask} title="Poids visé" label="Poids en kg" numeric initial={String(s.user.target).replace('.', ',')} onClose={() => setAsk(false)} check={(v) => { const n = Number(v.replace(',', '.')); return n >= 35 && n <= 250 ? null : 'Entre une valeur de 35 à 250.'; }} onOk={(v) => set((x) => ({ user: { ...x.user, target: Number(v.replace(',', '.')) } }))} />
    </Screen>
  );
}

const PREFS: [string, string, ImgName][] = [
  ['oeufs', 'Œufs', 'c_oeufs'], ['poulet', 'Poulet', 'c_poulet'], ['saumon', 'Saumon', 'c_saumoncru'], ['lentilles', 'Lentilles', 'c_lentilles'], ['riz', 'Riz', 'c_riz'], ['pain', 'Pain complet', 'c_pain'],
  ['brocoli', 'Brocoli', 'c_brocoli'], ['tomates', 'Tomates', 'c_tomate'], ['carottes', 'Carottes', 'c_carotte'], ['avocat', 'Avocat', 'c_avocat'], ['banane', 'Banane', 'c_banane'], ['fraises', 'Fraises', 'c_fraise'],
];
const Skip = ({ onPress }: { onPress: () => void }) => <Link s={15} w={500} onPress={onPress} style={{ paddingVertical: 12, paddingHorizontal: 10 }}>Passer</Link>;
export function Preferences() {
  const nav = useNav();
  const edit = useParams<'Preferences'>()?.edit;
  const { s, set } = useStore();
  const n = s.liked.length;
  const home = () => nav.reset({ index: 0, routes: [{ name: 'Accueil' }] });
  return (
    <Screen bg={C.white} foot={<Row between gap={16}><Txt s={15} w={500}>{`${n} ${n > 1 ? 'aliments choisis' : 'aliment choisi'}`}</Txt><Btn off={n < 5} onPress={() => nav.navigate('Exclusions', { edit })} style={{ paddingHorizontal: 34 }}>Suivant</Btn></Row>}>
      <Nav right={edit ? null : <Skip onPress={home} />} />
      {edit ? null : <Steps i={2} n={3} />}
      <Pad t={0}>
        <H1 sub="Choisis au moins cinq aliments. Tes suggestions partiront de là.">Qu’aimes-tu manger ?</H1>
        <Grid cols={3}>
          {PREFS.map(([id, t, img]) => {
            const on = s.liked.includes(id);
            return (
              <Pressable key={id} accessibilityRole="checkbox" accessibilityLabel={t} accessibilityState={{ checked: on }} onPress={() => set((x) => ({ liked: toggle(x.liked, id) }))}
                style={{ alignItems: 'center', gap: 8, paddingTop: 14, paddingHorizontal: 6, paddingBottom: 12, borderRadius: 16, borderWidth: 2, borderColor: on ? C.main : C.tile, backgroundColor: on ? C.soft : C.white }}>
                <Cut n={img} w={76} h={68} /><Txt lh={18} w={600} c={C.dark} center>{t}</Txt>
                {on ? <Badge n="check" c={C.main} at={7} /> : null}
              </Pressable>
            );
          })}
        </Grid>
      </Pad>
    </Screen>
  );
}
const Badge = ({ n, c, at }: { n: 'check' | 'x'; c: string; at: number }) => <View style={{ position: 'absolute', right: at, top: at, width: 22, height: 22, borderRadius: 11, backgroundColor: c, alignItems: 'center', justifyContent: 'center' }}><Icon n={n} s={13} c={C.white} w={3} /></View>;

const EXC: [string, string, ImgName][] = [['oeufs', 'Œufs', 'c_oeufs'], ['poisson', 'Poisson', 'c_saumoncru'], ['coque', 'Fruits à coque', 'c_noix'], ['gluten', 'Gluten', 'c_pain'], ['lait', 'Lait', 'c_yaourt'], ['banane', 'Banane', 'c_banane']];
export function Exclusions() {
  const nav = useNav();
  const edit = useParams<'Exclusions'>()?.edit;
  const { s, set } = useStore();
  const [ask, setAsk] = useState(false);
  const n = s.excluded.length;
  const end = () => nav.reset({ index: 0, routes: [{ name: edit ? 'Profil' : 'Accueil' }] });
  return (
    <Screen bg={C.white} foot={<Row between gap={16}><Txt s={15} w={500}>{n > 1 ? `${n} aliments exclus ici` : `${n} aliment exclu ici`}</Txt><Btn onPress={end} style={{ paddingHorizontal: 34 }}>Terminer</Btn></Row>}>
      <Nav right={edit ? null : <Skip onPress={end} />} />
      {edit ? null : <Steps i={3} n={3} />}
      <Pad gap={24} t={0}>
        <H1 sub="Touche un aliment pour l’exclure. Il n’apparaîtra dans aucune suggestion.">Que faut-il éviter ?</H1>
        <Grid cols={3} rowGap={18}>
          {EXC.map(([id, t, img]) => {
            const on = s.excluded.includes(id);
            return (
              <Pressable key={id} accessibilityRole="checkbox" accessibilityLabel={`Exclure : ${t}`} accessibilityState={{ checked: on }} onPress={() => set((x) => ({ excluded: toggle(x.excluded, id) }))} style={{ alignItems: 'center', gap: 8 }}>
                <View style={{ width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: on ? C.red : 'transparent', backgroundColor: on ? C.redSoft : '#F1F3EB', alignItems: 'center', justifyContent: 'center' }}>
                  <Cut n={img} w={66} h={62} />{on ? <Badge n="x" c={C.red} at={2} /> : null}
                </View>
                <Txt lh={18} w={500} center>{t}</Txt>
              </Pressable>
            );
          })}
        </Grid>
        <Col gap={10}>
          <H2>Autre chose ?</H2>
          <Row gap={8} wrap>
            {s.excludedMore.map((x) => <Tag key={x} icon="x" label={`Retirer ${x}`} onPress={() => set((p) => ({ excludedMore: p.excludedMore.filter((y) => y !== x) }))}>{x}</Tag>)}
            <Btn kind="s" s={13} onPress={() => setAsk(true)} style={{ minHeight: 32, paddingHorizontal: 14 }}>Ajouter</Btn>
          </Row>
        </Col>
        <Note icon="lock" bg={C.soft} c={C.dark}>En cas d’allergie, lis toujours l’étiquette du produit. Ces choix restent privés.</Note>
      </Pad>
      <Ask open={ask} title="Ajouter une exclusion" label="Aliment à éviter" cta="Ajouter" onClose={() => setAsk(false)} onOk={(v) => set((p) => ({ excludedMore: p.excludedMore.includes(v) ? p.excludedMore : [...p.excludedMore, v] }))} />
    </Screen>
  );
}
export const Loading = () => <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.dark }}><ActivityIndicator color={C.white} /></View>;
