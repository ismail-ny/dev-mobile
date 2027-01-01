import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type StyleProp, type TextInputProps, type TextStyle, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { ICONS, type IconName } from './icons';
import { IMG, type ImgName } from './images';
import { useNav, type RouteName } from './nav';
import { C, FONT, SHADOW, type Weight } from './theme';

type Kids = React.ReactNode;
type VS = StyleProp<ViewStyle>;

// ---------- Texte ----------
const NB = '\u00a0';
/** Espaces insécables : les nombres restent collés à leur unité */
const keep = (t: string) =>
  t.replace(/(\d) (kg|g|ml|DH|kcal|min|cm|km|L|h|s)(?![A-Za-zÀ-ÿœ])/g, `$1${NB}$2`).replace(/ ([?!:;»÷×=])/g, `${NB}$1`).replace(/« /g, `«${NB}`).replace(/≈ /g, `≈${NB}`);
const glue = (c: Kids): Kids => {
  const a = React.Children.toArray(c);
  return a.length && a.every((x) => typeof x === 'string' || typeof x === 'number') ? keep(a.join('')) : typeof c === 'string' ? keep(c) : c;
};
type TxtProps = { s?: number; c?: string; w?: Weight; lh?: number; ls?: number; center?: boolean; style?: StyleProp<TextStyle>; children?: Kids; onPress?: () => void; role?: 'header'; lines?: number };
export function Txt({ s = 14, c = C.text, w = 400, lh, ls, center, style, children, onPress, role, lines }: TxtProps) {
  return (
    <Text
      accessibilityRole={role ?? (onPress ? 'link' : undefined)} onPress={onPress} numberOfLines={lines} maxFontSizeMultiplier={1.3}
      style={[{ fontSize: s, lineHeight: lh ?? Math.round(s * 1.42), color: c, fontFamily: FONT[w], flexShrink: 1 }, ls ? { letterSpacing: s * ls } : null, center ? { textAlign: 'center' } : null, style]}>
      {glue(children)}
    </Text>
  );
}
export const H1 = ({ children, sub, c = C.dark }: { children: Kids; sub?: string; c?: string }) => (
  <View><Txt role="header" s={26} lh={32} w={600} ls={-0.02} c={c}>{children}</Txt>{sub ? <Txt c={C.mute} style={{ marginTop: 4 }}>{sub}</Txt> : null}</View>
);
export function H2({ children, action, onPress }: { children: Kids; action?: string; onPress?: () => void }) {
  return (
    <Row between style={{ alignItems: 'baseline' }}>
      <Txt role="header" s={17} lh={24} w={600} ls={-0.01} c={C.dark}>{children}</Txt>
      {action ? <Pressable accessibilityRole="link" hitSlop={12} onPress={onPress}><Txt w={500} c={C.main}>{action}</Txt></Pressable> : null}
    </Row>
  );
}
export const Link = ({ children, onPress, s = 14, w = 600, c = C.main, style }: { children: Kids; onPress: () => void; s?: number; w?: Weight; c?: string; style?: VS }) => (
  <Pressable accessibilityRole="link" hitSlop={10} onPress={onPress} style={style}><Txt s={s} w={w} c={c}>{children}</Txt></Pressable>
);

// ---------- Mise en page ----------
export const Row = ({ children, gap, between, style, wrap }: { children?: Kids; gap?: number; between?: boolean; style?: VS; wrap?: boolean }) => (
  <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, between && { justifyContent: 'space-between' }, wrap && { flexWrap: 'wrap' }, style]}>{children}</View>
);
export const Col = ({ children, gap, style }: { children?: Kids; gap?: number; style?: VS }) => <View style={[{ gap }, style]}>{children}</View>;
export const Fill = ({ children, style }: { children?: Kids; style?: VS }) => <View style={[{ flex: 1, minWidth: 0 }, style]}>{children}</View>;
export const Card = ({ children, style, gap, onPress, label }: { children?: Kids; style?: VS; gap?: number; onPress?: () => void; label?: string }) =>
  onPress ? <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={[u.card, { gap }, style]}>{children}</Pressable> : <View style={[u.card, { gap }, style]}>{children}</View>;
/** Grille à colonnes égales */
export function Grid({ cols, gap = 10, rowGap, children }: { cols: number; gap?: number; rowGap?: number; children: Kids }) {
  const a = React.Children.toArray(children);
  const rows: Kids[][] = [];
  for (let i = 0; i < a.length; i += cols) rows.push(a.slice(i, i + cols));
  return (
    <View style={{ gap: rowGap ?? gap }}>
      {rows.map((r, i) => (
        <View key={i} style={{ flexDirection: 'row', gap }}>
          {r.map((x, j) => <View key={j} style={{ flex: 1, minWidth: 0 }}>{x}</View>)}
          {Array.from({ length: cols - r.length }, (_, j) => <View key={`v${j}`} style={{ flex: 1 }} />)}
        </View>
      ))}
    </View>
  );
}
export const line = (i: number): ViewStyle | null => (i ? { borderTopWidth: 1, borderTopColor: C.line } : null);

// ---------- Icônes et photos ----------
export const Icon = ({ n, s = 22, c = C.dark, w = 1.8, fill = 'none' }: { n: IconName; s?: number; c?: string; w?: number; fill?: string }) => (
  <Svg width={s} height={s} viewBox="0 0 24 24"><Path d={ICONS[n]} fill={fill} stroke={c} strokeWidth={n === 'more' ? 3 : w} strokeLinecap="round" strokeLinejoin="round" /></Svg>
);
export const Photo = ({ n, w = '100%', h, r = 0, pos = ['50%', '50%'], style }: { n: ImgName; w?: number | '100%'; h: number; r?: number; pos?: [string, string]; style?: object }) => (
  <Image source={IMG[n].src} alt={IMG[n].alt} contentFit="cover" contentPosition={{ left: pos[0] as `${number}%`, top: pos[1] as `${number}%` }} style={[{ width: w, height: h, borderRadius: r }, style]} />
);
export const Cut = ({ n, w, h, style }: { n: ImgName; w: number | '100%'; h: number; style?: object }) => (
  <Image source={IMG[n].src} alt={IMG[n].alt} contentFit="contain" style={[{ width: w, height: h }, style]} />
);
/** Vignette : aliment détouré sur fond vert tendre, photo pleine, ou initiale si aucune photo n'existe */
export function Thumb({ n, letter, s = 64, bg = C.soft, r = 16, k = 0.82 }: { n?: ImgName; letter?: string; s?: number; bg?: string; r?: number; k?: number }) {
  if (n && !n.startsWith('c_')) return <Photo n={n} w={s} h={s} r={r} />;
  return (
    <View style={{ width: s, height: s, borderRadius: r, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {n ? <Cut n={n} w={Math.round(s * k)} h={Math.round(s * k)} /> : <Txt s={17} w={600} c={C.main}>{letter?.charAt(0)}</Txt>}
    </View>
  );
}
const FACE: Partial<Record<ImgName, [string, string]>> = { n_homme: ['62%', '30%'], n_femme: ['66%', '20%'], n_femme2: ['62%', '18%'] };
export const Avatar = ({ n, name, s = 42, border }: { n?: ImgName; name: string; s?: number; border?: string }) =>
  n ? <Photo n={n} w={s + (border ? 4 : 0)} h={s + (border ? 4 : 0)} r={s} pos={FACE[n]} style={border ? { borderWidth: 2, borderColor: border } : undefined} />
    : <View style={{ width: s, height: s, borderRadius: s / 2, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}><Txt s={Math.round(s * 0.36)} w={600} c={C.main}>{name.split(' ').map((x) => x[0]).join('').slice(0, 2)}</Txt></View>;

// ---------- Boutons ----------
export function IconBtn({ n, label, onPress, bg, c = C.dark, s = 44, style, fill, icon = 22 }: { n: IconName; label: string; onPress?: () => void; bg?: string; c?: string; s?: number; style?: VS; fill?: string; icon?: number }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={s < 44 ? (44 - s) / 2 : 0}
      style={({ pressed }) => [{ width: s, height: s, borderRadius: s / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 }, style]}>
      <Icon n={n} c={c} fill={fill} s={icon} />
    </Pressable>
  );
}
export const Mini = ({ n, label, onPress }: { n: 'plus' | 'minus'; label: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 }]}>
    <Icon n={n} s={18} c={C.main} w={2.2} />
  </Pressable>
);
export function Btn({ children, onPress, kind = 'p', icon, small, style, off, s, c }: { children: Kids; onPress?: () => void; kind?: 'p' | 's' | 'o'; icon?: IconName; small?: boolean; style?: VS; off?: boolean; s?: number; c?: string }) {
  const fg = c ?? (kind === 'p' ? C.white : kind === 's' ? C.main : C.dark);
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!off }} disabled={off} onPress={onPress}
      style={({ pressed }) => [u.btn, { backgroundColor: kind === 'p' ? C.main : kind === 's' ? C.soft : C.white, opacity: off ? 0.45 : pressed ? 0.75 : 1 }, kind === 'o' && { borderWidth: 1, borderColor: C.field }, small && { minHeight: 44 }, style]}>
      {icon ? <Icon n={icon} c={fg} s={small ? 18 : 20} /> : null}
      <Txt s={s ?? (small ? 15 : 16)} lh={20} w={600} c={fg} center>{children}</Txt>
    </Pressable>
  );
}
export const Chip = ({ children, on, onPress, down }: { children: Kids; on?: boolean; onPress?: () => void; down?: boolean }) => (
  <Pressable accessibilityRole="button" accessibilityState={{ selected: !!on }} onPress={onPress}
    style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 44, paddingHorizontal: 15, borderRadius: 22, borderWidth: 1, borderColor: on ? C.dark : C.border, backgroundColor: on ? C.dark : C.white }}>
    <Txt w={500} lh={18} c={on ? C.white : C.text}>{children}</Txt>{down ? <Icon n="down" s={16} c={on ? C.white : C.text} /> : null}
  </Pressable>
);
export const Chips = ({ children }: { children: Kids }) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ marginHorizontal: -20, flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>{children}</ScrollView>
);
export const Tag = ({ children, icon, bg = C.soft, onPress, label }: { children: Kids; icon?: IconName; bg?: string; onPress?: () => void; label?: string }) => {
  const st: ViewStyle = { flexDirection: 'row', alignItems: 'center', gap: 6, height: 32, paddingHorizontal: 12, borderRadius: 16, backgroundColor: bg };
  const inner = <>{icon ? <Icon n={icon} s={16} /> : null}<Txt s={13} lh={16} w={500} c={C.dark}>{children}</Txt></>;
  return onPress ? <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={6} onPress={onPress} style={st}>{inner}</Pressable> : <View style={st}>{inner}</View>;
};
export function Seg<T extends string>({ items, value, onChange, dark, s = 14 }: { items: readonly T[]; value: T; onChange: (v: T) => void; dark?: boolean; s?: number }) {
  return (
    <View style={{ flexDirection: 'row', padding: 4, borderRadius: 26, backgroundColor: dark ? C.darkSoft : C.seg }}>
      {items.map((t) => {
        const on = t === value;
        return (
          <Pressable key={t} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => onChange(t)} style={{ flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.white : 'transparent' }}>
            <Txt s={s} lh={18} w={600} c={on || !dark ? C.dark : C.white}>{t}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
export function Check({ on, onPress, label, s = 24, tint = C.ok }: { on: boolean; onPress: () => void; label: string; s?: number; tint?: string }) {
  return (
    <Pressable accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked: on }} hitSlop={(48 - s) / 2} onPress={onPress}
      style={{ width: s, height: s, borderRadius: s * 0.15, borderWidth: on ? 0 : 1.2, borderColor: '#767676', backgroundColor: on ? tint : C.white, alignItems: 'center', justifyContent: 'center' }}>
      {on ? <Icon n="check" s={s * 0.95} c={C.white} w={3} /> : null}
    </Pressable>
  );
}
export const Radio = ({ on }: { on: boolean }) => (
  <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: on ? 2 : 1.2, borderColor: on ? C.main : '#767676', alignItems: 'center', justifyContent: 'center', backgroundColor: C.white }}>
    {on ? <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: C.main }} /> : null}
  </View>
);
export const Toggle = ({ on, onPress, label }: { on: boolean; onPress: () => void; label: string }) => (
  <Pressable accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: on }} hitSlop={8} onPress={onPress} style={{ width: 48, height: 28, borderRadius: 14, backgroundColor: on ? C.main : C.chevron }}>
    <View style={{ position: 'absolute', top: 3, left: on ? 23 : 3, width: 22, height: 22, borderRadius: 11, backgroundColor: C.white }} />
  </Pressable>
);

// ---------- Saisie ----------
const noOutline = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;
export function Field({ label, secret, error, ...p }: { label: string; secret?: boolean; error?: string | null } & TextInputProps) {
  const [show, setShow] = useState(false);
  return (
    <Col gap={6}>
      <Txt w={500}>{label}</Txt>
      <View>
        <TextInput accessibilityLabel={label} secureTextEntry={secret && !show} placeholderTextColor={C.chevron} {...p} style={[u.input, secret && { paddingRight: 48 }, error ? { borderColor: C.red } : null, noOutline]} />
        {secret ? <IconBtn n="eye" label={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} c={C.mute} onPress={() => setShow(!show)} style={{ position: 'absolute', right: 3, top: 3 }} /> : null}
      </View>
      {error ? <Txt s={13} c={C.red}>{error}</Txt> : null}
    </Col>
  );
}
export const Search = ({ ph, value, onChange, right }: { ph: string; value: string; onChange: (v: string) => void; right?: Kids }) => (
  <Row gap={10}>
    <Row gap={10} style={u.search}>
      <Icon n="search" s={20} c={C.mute} />
      <TextInput accessibilityLabel={ph} placeholder={ph} placeholderTextColor="#757575" value={value} onChangeText={onChange} returnKeyType="search" style={[{ flex: 1, minWidth: 0, padding: 0, fontFamily: FONT[400], fontSize: 15, color: C.text }, noOutline]} />
      {value ? <IconBtn n="x" label="Effacer la recherche" s={28} icon={16} c={C.mute} onPress={() => onChange('')} /> : null}
    </Row>
    {right}
  </Row>
);

// ---------- Indicateurs ----------
export const Bar = ({ v, c = C.main, h = 6, bg = C.track }: { v: number; c?: string; h?: number; bg?: string }) => (
  <View style={{ height: h, borderRadius: h, backgroundColor: bg, overflow: 'hidden' }}><View style={{ width: `${Math.max(0, Math.min(100, v))}%`, height: '100%', borderRadius: h, backgroundColor: c }} /></View>
);
export function Ring({ v, s, sw, c = C.main, bg = C.track, label, children }: { v: number; s: number; sw: number; c?: string; bg?: string; label: string; children?: Kids }) {
  const r = (s - sw) / 2, q = 2 * Math.PI * r;
  return (
    <View accessible accessibilityLabel={label} style={{ width: s, height: s }}>
      <Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
        <Circle cx={s / 2} cy={s / 2} r={r} fill="none" stroke={bg} strokeWidth={sw} />
        {v > 0 ? <Circle cx={s / 2} cy={s / 2} r={r} fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" strokeDasharray={[(q * Math.min(v, 100)) / 100, q]} transform={`rotate(-90 ${s / 2} ${s / 2})`} /> : null}
      </Svg>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>{children}</View>
    </View>
  );
}
export const Stats = ({ items, bg = C.white }: { items: [string, string][]; bg?: string }) => (
  <View style={{ flexDirection: 'row', gap: 8 }}>
    {items.map(([v, l]) => <View key={l} style={{ flex: 1, paddingVertical: 12, paddingHorizontal: 4, borderRadius: 14, backgroundColor: bg }}><Txt s={18} w={600} c={C.dark} center>{v}</Txt><Txt s={12} c={C.mute} center>{l}</Txt></View>)}
  </View>
);
export const Note = ({ icon, bg, c, children }: { icon: IconName; bg: string; c: string; children: Kids }) => (
  <Row gap={12} style={{ alignItems: 'flex-start', padding: 14, borderRadius: 14, backgroundColor: bg }}><Icon n={icon} s={20} c={c} /><Fill>{typeof children === 'string' ? <Txt c={c}>{children}</Txt> : children}</Fill></Row>
);
export const Empty = ({ children }: { children: Kids }) => <View style={{ padding: 28 }}><Txt s={15} c={C.mute} center>{children}</Txt></View>;

// ---------- Écran ----------
const TABS: { t: string; i: IconName; to: RouteName; k: Tab }[] = [
  { k: 'a', t: 'Accueil', i: 'home', to: 'Accueil' }, { k: 'p', t: 'Programme', i: 'cal', to: 'Programme' }, { k: 'n', t: 'Nutrition', i: 'fork', to: 'Journal' },
  { k: 's', t: 'Statistiques', i: 'chart', to: 'Statistiques' }, { k: 'u', t: 'Profil', i: 'user', to: 'Profil' },
];
export type Tab = 'a' | 'p' | 'n' | 's' | 'u';
function TabBar({ on }: { on: Tab }) {
  const nav = useNav();
  const { bottom } = useSafeAreaInsets();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.line, paddingBottom: Math.max(0, bottom - 8) }}>
      {TABS.map((x) => {
        const a = x.k === on;
        return (
          <Pressable key={x.k} accessibilityRole="tab" accessibilityState={{ selected: a }} accessibilityLabel={x.t} onPress={() => nav.reset({ index: 0, routes: [{ name: x.to }] })} style={{ flex: 1, alignItems: 'center', gap: 4, paddingTop: 10, paddingBottom: 18 }}>
            <Icon n={x.i} s={23} c={a ? C.main : C.mute} w={a ? 2.1 : 1.7} />
            <Txt s={11} lh={14} w={a ? 600 : 500} c={a ? C.main : C.mute} lines={1}>{x.t}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
export function Screen({ children, tab, bg = C.bg, top, light, foot, fab, onFab }: { children: Kids; tab?: Tab; bg?: string; top?: string; light?: boolean; foot?: Kids; fab?: string; onFab?: () => void }) {
  const i = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style={light ? 'light' : 'dark'} />
      <View style={{ height: i.top, backgroundColor: top ?? bg }} />
      <View style={{ flex: 1 }}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{children}</ScrollView>
        {fab ? (
          <Pressable accessibilityRole="button" accessibilityLabel={fab} onPress={onFab} style={({ pressed }) => [{ position: 'absolute', right: 18, bottom: 18, width: 58, height: 58, borderRadius: 29, backgroundColor: C.saffron, alignItems: 'center', justifyContent: 'center', boxShadow: '0px 6px 16px rgba(34, 57, 44, 0.28)', opacity: pressed ? 0.85 : 1 }]}>
            <Icon n="plus" s={26} w={2.4} />
          </Pressable>
        ) : null}
      </View>
      {foot ? <View style={{ backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.line, paddingHorizontal: 20, paddingTop: 14, paddingBottom: Math.max(26, i.bottom + 10) }}>{foot}</View> : null}
      {tab ? <TabBar on={tab} /> : null}
    </KeyboardAvoidingView>
  );
}
export const Pad = ({ children, gap = 20, t = 4, b = 24, style }: { children: Kids; gap?: number; t?: number; b?: number; style?: VS }) => <View style={[{ gap, paddingHorizontal: 20, paddingTop: t, paddingBottom: b }, style]}>{children}</View>;
export function Nav({ title, back, right }: { title?: string; back?: () => void; right?: Kids }) {
  const nav = useNav();
  return (
    <Row style={{ paddingTop: 14, paddingHorizontal: 10, paddingBottom: 6, minHeight: 44 }}>
      <IconBtn n="back" label="Retour" onPress={back ?? (() => (nav.canGoBack() ? nav.goBack() : nav.reset({ index: 0, routes: [{ name: 'Accueil' }] })))} />
      <Fill>{title ? <Txt role="header" s={17} w={600} ls={-0.01} c={C.dark}>{title}</Txt> : null}</Fill>
      {right}
    </Row>
  );
}
export const Dark = ({ children, b = 76 }: { children: Kids; b?: number }) => <View style={{ backgroundColor: C.dark, paddingTop: 22, paddingHorizontal: 20, paddingBottom: b, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>{children}</View>;
export const DarkBtn = ({ n, label, onPress }: { n: IconName; label: string; onPress?: () => void }) => <IconBtn n={n} label={label} onPress={onPress} bg={C.darkSoft} c={C.white} />;
export const DarkHead = ({ title, sub, children }: { title: string; sub?: string; children?: Kids }) => (
  <Row between gap={12}><View style={{ flexShrink: 1 }}>{sub ? <Txt c={C.onDark}>{sub}</Txt> : null}<H1 c={C.white}>{title}</H1></View><Row gap={8}>{children}</Row></Row>
);
export const Steps = ({ i, n }: { i: number; n: number }) => (
  <View accessible accessibilityLabel={`Étape ${i} sur ${n}`} style={{ flexDirection: 'row', gap: 6, paddingHorizontal: 20, paddingBottom: 18 }}>{Array.from({ length: n }, (_, k) => <View key={k} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: k < i ? C.main : C.track }} />)}</View>
);

// ---------- Feuilles (choix, saisie, confirmation) ----------
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: Kids }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable accessibilityLabel="Fermer" onPress={onClose} style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(18, 28, 21, 0.5)' }]} />
        <View accessibilityViewIsModal style={{ backgroundColor: C.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '85%', paddingBottom: Math.max(20, bottom + 8) }}>
          <Row between style={{ paddingTop: 14, paddingLeft: 20, paddingRight: 10, paddingBottom: 4 }}><Txt role="header" s={18} w={600} c={C.dark}>{title}</Txt><IconBtn n="x" label="Fermer" onPress={onClose} /></Row>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 8, gap: 12 }}>{children}</ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
export const Option = ({ children, on, onPress, i, red }: { children: string; on?: boolean; onPress: () => void; i: number; red?: boolean }) => (
  <Pressable accessibilityRole="button" accessibilityState={{ selected: !!on }} onPress={onPress} style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 52 }, line(i)]}>
    <Txt s={16} w={on ? 600 : 500} c={red ? C.red : C.text}>{children}</Txt>{on ? <Icon n="check" c={C.main} w={2.4} /> : null}
  </Pressable>
);
/** Puce qui ouvre une liste de choix */
export function Picker<T extends string>({ label, all, options, value, onChange, always }: { label: string; all?: string; options: readonly T[]; value: T | null; onChange: (v: T | null) => void; always?: boolean }) {
  const [open, setOpen] = useState(false);
  const pick = (v: T | null) => { onChange(v); setOpen(false); };
  return (
    <>
      <Chip down on={always || value !== null} onPress={() => setOpen(true)}>{value ?? label}</Chip>
      <Sheet open={open} onClose={() => setOpen(false)} title={label}>
        <View>{all ? <Option i={0} on={value === null} onPress={() => pick(null)}>{all}</Option> : null}{options.map((o, i) => <Option key={o} i={all ? 1 : i} on={o === value} onPress={() => pick(o)}>{o}</Option>)}</View>
      </Sheet>
    </>
  );
}
/** Demande une valeur ou un texte */
export function Ask({ open, title, label, initial = '', cta = 'Enregistrer', onClose, onOk, numeric, check, multiline, help }: { open: boolean; title: string; label: string; initial?: string; cta?: string; onClose: () => void; onOk: (v: string) => void; numeric?: boolean; check?: (v: string) => string | null; multiline?: boolean; help?: string }) {
  const [v, setV] = useState(initial);
  const [err, setErr] = useState<string | null>(null);
  const [was, setWas] = useState(open);
  if (open !== was) { setWas(open); if (open) { setV(initial); setErr(null); } }
  const ok = () => { const e = !v.trim() ? 'Ce champ est vide.' : check?.(v) ?? null; if (e) return setErr(e); onOk(v.trim()); onClose(); };
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <Field label={label} value={v} onChangeText={setV} error={err} keyboardType={numeric ? 'decimal-pad' : 'default'} autoFocus multiline={multiline} />
      {help ? <Txt s={13} c={C.mute}>{help}</Txt> : null}
      <Btn onPress={ok}>{cta}</Btn>
    </Sheet>
  );
}
export function Confirm({ open, title, text, cta, onClose, onOk, red }: { open: boolean; title: string; text: string; cta: string; onClose: () => void; onOk: () => void; red?: boolean }) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <Txt s={15}>{text}</Txt>
      <Btn onPress={() => { onClose(); onOk(); }} style={red ? { backgroundColor: C.red } : undefined}>{cta}</Btn>
      <Btn kind="o" onPress={onClose}>Annuler</Btn>
    </Sheet>
  );
}
export const num = (v: string) => Number(v.replace(',', '.').replace(/\s/g, ''));
export const between = (a: number, b: number) => (v: string) => { const n = num(v); return Number.isFinite(n) && n >= a && n <= b ? null : `Entre une valeur de ${a} à ${b}.`; };

export const u = StyleSheet.create({
  card: { backgroundColor: C.white, borderRadius: 16, boxShadow: SHADOW },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 50, paddingHorizontal: 20, borderRadius: 25 },
  input: { height: 50, paddingHorizontal: 14, borderWidth: 1, borderColor: C.field, borderRadius: 12, backgroundColor: C.white, fontFamily: FONT[400], fontSize: 16, color: C.text },
  search: { flex: 1, minWidth: 0, height: 48, paddingHorizontal: 14, borderRadius: 12, backgroundColor: C.white, borderWidth: 1, borderColor: C.border },
});
