import type { Settings } from './store';

export type Zone = { n: number; min: number; max: number };

// Heart Rate Reserve (Karvonen): 40/60/70/80/90/100 % of reserve on top of resting HR.
// % Max HR: 50/60/70/80/90/100 % of max HR.
export function computeZones(s: Pick<Settings, 'restingHr' | 'maxHr' | 'zoneMethod'>): Zone[] {
  const edges = s.zoneMethod === 'hrr' ? [0.4, 0.6, 0.7, 0.8, 0.9, 1] : [0.5, 0.6, 0.7, 0.8, 0.9, 1];
  const hr = (p: number) =>
    Math.round(s.zoneMethod === 'hrr' ? s.restingHr + p * (s.maxHr - s.restingHr) : p * s.maxHr);
  const zones: Zone[] = [];
  for (let i = 0; i < 5; i++) {
    zones.push({ n: i + 1, min: i === 0 ? hr(edges[0]) : hr(edges[i]) + 1, max: hr(edges[i + 1]) });
  }
  return zones;
}

export function zoneOf(bpm: number | null, zones: Zone[]): number {
  if (bpm == null) return 0;
  if (bpm < zones[0].min) return 0;
  for (const z of zones) if (bpm <= z.max) return z.n;
  return 5;
}
