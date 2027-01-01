import React from 'react';
import Svg, { Circle, Line, Path, Polyline, Rect, Text as SText } from 'react-native-svg';
import { fr } from './lib/calc';
import { C, FONT } from './theme';

type BarsProps = { values: number[]; labels: string[]; limit?: number; label: string; height?: number; max?: number; sel?: number; fmt?: (v: number) => string; warn?: boolean };
/** Histogramme. `limit` : pointillé ; `warn` : colore les barres qui dépassent. */
export function Bars({ values, labels, limit = 0, label, height: H = 130, max, sel = values.length - 1, fmt = (v) => fr(v), warn = false }: BarsProps) {
  const W = 318, top = max ?? Math.max(...values, limit, 0.01) * 1.06, st = W / values.length, bw = Math.min(64, st - 7);
  const y = 4 + H - (limit / top) * H;
  return (
    <Svg accessible accessibilityLabel={label} width="100%" height={H + 28} viewBox={`0 0 ${W} ${H + 28}`}>
      {values.map((v, i) => {
        const h = Math.max(2, Math.min(H, (v / top) * H)), x = i * st + (st - bw) / 2, over = warn && limit > 0 && v > limit;
        return (
          <React.Fragment key={i}>
            <Rect x={x} y={4 + H - h} width={bw} height={h} rx={6} fill={over ? C.over : i === sel ? C.main : C.bar} />
            <SText x={x + bw / 2} y={h > 22 ? H - 6 : H - h - 1} textAnchor="middle" fontSize={12} fontFamily={FONT[600]} fill={(over || i === sel) && h > 22 ? C.white : C.dark}>{fmt(v)}</SText>
            <SText x={x + bw / 2} y={H + 23} textAnchor="middle" fontSize={12} fontFamily={FONT[400]} fill={C.mute}>{labels[i]}</SText>
          </React.Fragment>
        );
      })}
      {limit ? <Line x1={0} x2={W} y1={y} y2={y} stroke={C.dark} strokeWidth={1.4} strokeDasharray={[4, 4]} /> : null}
    </Svg>
  );
}
/** Courbe avec repères horizontaux entiers */
export function Curve({ values, labels, unit, label, height: H = 150 }: { values: number[]; labels: string[]; unit: string; label: string; height?: number }) {
  if (!values.length) return null;
  const W = 318, n = values.length;
  const lo = Math.floor(Math.min(...values)) - 1, hi = Math.ceil(Math.max(...values));
  const step = Math.max(1, Math.ceil((hi - lo) / 5));
  const X = (i: number) => (n > 1 ? 34 + (i * (W - 46)) / (n - 1) : W / 2), Y = (v: number) => 12 + ((hi - v) / (hi - lo)) * H;
  const grid = []; for (let g = lo; g <= hi; g += step) grid.push(g);
  return (
    <Svg accessible accessibilityLabel={label} width="100%" height={H + 40} viewBox={`0 0 ${W} ${H + 40}`}>
      {grid.map((g) => <React.Fragment key={g}><Line x1={34} x2={W} y1={Y(g)} y2={Y(g)} stroke={C.line} /><SText x={0} y={Y(g) + 4} fontSize={12} fontFamily={FONT[400]} fill={C.mute}>{g}</SText></React.Fragment>)}
      <Polyline points={values.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')} fill="none" stroke={C.main} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      {values.map((v, i) => (
        <React.Fragment key={i}>
          <Circle cx={X(i)} cy={Y(v)} r={i === n - 1 ? 5 : 3} fill={C.main} stroke={C.white} strokeWidth={1.5} />
          {labels[i] ? <SText x={X(i)} y={H + 34} textAnchor={i === 0 ? 'start' : 'middle'} fontSize={12} fontFamily={FONT[400]} fill={C.mute}>{labels[i]}</SText> : null}
        </React.Fragment>
      ))}
      <SText x={X(n - 1) + 4} y={Y(values[n - 1]) + 22} textAnchor="end" fontSize={13} fontFamily={FONT[600]} fill={C.dark}>{`${fr(values[n - 1], 1)}\u00a0${unit}`}</SText>
    </Svg>
  );
}
export function Spark({ values, w = 126, h = 34 }: { values: number[]; w?: number; h?: number }) {
  if (!values.length) return <Svg width={w} height={h} />;
  const a = Math.min(...values), b = Math.max(...values);
  const p = values.map((v, i) => [4 + (i * (w - 8)) / Math.max(1, values.length - 1), 4 + ((b - v) / (b - a || 1)) * (h - 8)]);
  const last = p[p.length - 1];
  return (
    <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <Polyline points={p.map((x) => x.map((z) => z.toFixed(1)).join(',')).join(' ')} fill="none" stroke={C.main} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={last[0]} cy={last[1]} r={3.5} fill={C.main} />
    </Svg>
  );
}
export const Glass = ({ on, s }: { on: boolean; s: number }) => (
  <Svg width={s} height={s * 1.2} viewBox="0 0 24 29">
    <Path d="M3 2h18l-2 25H5z" fill="none" stroke={C.main} strokeWidth={1.8} strokeLinejoin="round" />
    {on ? <Path d="M4.6 10h14.8l-1.3 15.8H5.9z" fill={C.main} /> : null}
  </Svg>
);
