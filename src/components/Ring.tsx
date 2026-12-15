import React from 'react';
import Svg, { Path, Circle } from 'react-native-svg';
import { ZONE_COLORS } from '../theme';
import type { Zone } from '../zones';

const START = 135; // degrees, 0 = 12 o'clock, clockwise
const SWEEP = 270;
const GAP = 3;

function polar(cx: number, cy: number, r: number, deg: number) {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

function arc(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p0 = polar(cx, cy, r, a0);
  const p1 = polar(cx, cy, r, a1);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${p0.x} ${p0.y} A ${r} ${r} 0 ${large} 1 ${p1.x} ${p1.y}`;
}

/** Five-zone gauge with a dot showing where your heart rate sits. */
export function ZoneRing({ size, zones, bpm, activeZone, target }: { size: number; zones: Zone[]; bpm: number | null; activeZone: number; target?: number }) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 18;
  const lo = zones[0].min;
  const hi = zones[4].max;
  const per = SWEEP / 5;
  const frac = bpm == null ? 0 : Math.min(1, Math.max(0, (bpm - lo) / (hi - lo)));
  // place the dot within the zone band proportionally
  let dotDeg = START;
  if (bpm != null) {
    const zi = Math.max(0, activeZone - 1);
    const z = zones[zi];
    const within = activeZone === 0 ? 0 : Math.min(1, Math.max(0, (bpm - z.min) / Math.max(1, z.max - z.min)));
    dotDeg = activeZone === 0 ? START : START + zi * per + within * per;
  }
  const dot = polar(cx, cy, r, dotDeg);
  return (
    <Svg width={size} height={size}>
      {zones.map((z, i) => {
        const a0 = START + i * per + GAP / 2;
        const a1 = START + (i + 1) * per - GAP / 2;
        const on = activeZone === z.n;
        const isTarget = target === z.n;
        return (
          <Path
            key={z.n}
            d={arc(cx, cy, r, a0, a1)}
            stroke={ZONE_COLORS[z.n]}
            strokeOpacity={on ? 1 : isTarget ? 0.55 : 0.22}
            strokeWidth={on ? 16 : 12}
            strokeLinecap="butt"
            fill="none"
          />
        );
      })}
      {bpm != null && frac >= 0 ? <Circle cx={dot.x} cy={dot.y} r={13} fill={ZONE_COLORS[activeZone] ?? '#fff'} stroke="#fff" strokeWidth={3} /> : null}
    </Svg>
  );
}

/** Small decorative icons for the home cards. */
export function ModeIcon({ mode, color }: { mode: 'zone2' | 'race' | 'speed' | 'vo2'; color: string }) {
  const s = 64;
  if (mode === 'zone2' || mode === 'race') {
    const zones = [1, 2, 3, 4, 5];
    return (
      <Svg width={s} height={s}>
        {zones.map((n, i) => (
          <Path key={n} d={arc(32, 32, 26, START + i * 54 + 2, START + (i + 1) * 54 - 2)} stroke={n === (mode === 'zone2' ? 2 : 3) ? color : '#3A3D4A'} strokeWidth={5} fill="none" />
        ))}
      </Svg>
    );
  }
  if (mode === 'speed') {
    return (
      <Svg width={s} height={s}>
        <Path d="M 18 18 H 44 A 14 14 0 0 1 44 46 H 18 A 14 14 0 0 1 18 18 Z" stroke="#3A3D4A" strokeWidth={5} fill="none" />
        <Path d="M 30 18 H 44 A 14 14 0 0 1 44 46 H 20" stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" />
        <Circle cx={18} cy={46} r={5} fill={color} />
      </Svg>
    );
  }
  return (
    <Svg width={s} height={s}>
      <Circle cx={32} cy={35} r={22} stroke="#3A3D4A" strokeWidth={5} fill="none" />
      <Path d="M 28 6 H 36 M 32 6 V 12" stroke="#3A3D4A" strokeWidth={4} strokeLinecap="round" />
      <Path d={arc(32, 35, 22, 0, 130)} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" />
      <Path d="M 32 35 L 40 42" stroke={color} strokeWidth={4} strokeLinecap="round" />
      <Circle cx={32} cy={35} r={4} fill={color} />
    </Svg>
  );
}
