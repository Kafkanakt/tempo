import type { Units } from './store';

export const KM_PER_MI = 1.609344;

export function clock(sec: number) {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`;
}

export function distance(m: number, units: Units) {
  const v = units === 'km' ? m / 1000 : m / 1000 / KM_PER_MI;
  return `${v.toFixed(2)} ${units}`;
}

// pace stored as seconds per km
export function pace(secPerKm: number | null, units: Units) {
  if (secPerKm == null || !isFinite(secPerKm) || secPerKm <= 0 || secPerKm > 1800) return `--:--/${units}`;
  const v = units === 'km' ? secPerKm : secPerKm * KM_PER_MI;
  return `${clock(v)}/${units}`;
}

export function spokenPace(secPerKm: number, units: Units) {
  const v = Math.round(units === 'km' ? secPerKm : secPerKm * KM_PER_MI);
  const m = Math.floor(v / 60);
  const s = v % 60;
  return `${m} ${s === 0 ? 'flat' : s < 10 ? `oh ${s}` : s} per ${units === 'km' ? 'kilometer' : 'mile'}`;
}

export function spokenTime(sec: number) {
  const s = Math.round(sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (m === 0) return `${r} seconds`;
  if (r === 0) return `${m} minute${m === 1 ? '' : 's'}`;
  return `${m} minute${m === 1 ? '' : 's'} ${r}`;
}

export function shortDate(ts: number) {
  const d = new Date(ts);
  const now = new Date();
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  const t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (d.toDateString() === now.toDateString()) return `Today, ${t}`;
  if (d.toDateString() === y.toDateString()) return `Yesterday, ${t}`;
  return `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${t}`;
}
