import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { useSyncExternalStore } from 'react';

const TASK = 'tempo-run-location';

type Pt = { t: number; d: number }; // time (ms), cumulative distance (m)
type GpsState = { tracking: boolean; ok: boolean; distanceM: number; paceSecPerKm: number | null };

let g: GpsState = { tracking: false, ok: false, distanceM: 0, paceSecPerKm: null };
let last: { lat: number; lon: number; t: number } | null = null;
let trail: Pt[] = [];
let counting = false; // false while paused
const listeners = new Set<() => void>();
const set = (p: Partial<GpsState>) => {
  g = { ...g, ...p };
  listeners.forEach((l) => l());
};

export const getGps = () => g;
export function useGps<T>(select: (x: GpsState) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => select(g),
  );
}

function haversine(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const R = 6371000;
  const toR = (x: number) => (x * Math.PI) / 180;
  const dLat = toR(b.lat - a.lat);
  const dLon = toR(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function onLocation(l: Location.LocationObject) {
  const acc = l.coords.accuracy ?? 99;
  if (acc > 35) {
    set({ ok: false });
    return;
  }
  const p = { lat: l.coords.latitude, lon: l.coords.longitude, t: l.timestamp };
  if (!g.ok) set({ ok: true });
  if (!counting) {
    last = p;
    return;
  }
  if (last) {
    const dt = (p.t - last.t) / 1000;
    const dd = haversine(last, p);
    // Drop GPS jumps faster than ~ 9 m/s (2:00/km)
    if (dt > 0 && dd / dt < 9) {
      const distanceM = g.distanceM + dd;
      trail.push({ t: p.t, d: distanceM });
      // rolling pace over the last ~30 s
      while (trail.length > 2 && p.t - trail[0].t > 30000) trail.shift();
      const first = trail[0];
      const span = distanceM - first.d;
      const paceSecPerKm = span > 15 ? (p.t - first.t) / 1000 / (span / 1000) : null;
      set({ distanceM, paceSecPerKm });
    }
  }
  last = p;
}

TaskManager.defineTask(TASK, async ({ data, error }) => {
  if (error || !data) return;
  const { locations } = data as { locations: Location.LocationObject[] };
  locations.forEach(onLocation);
});

export async function requestGps(): Promise<boolean> {
  const fg = await Location.requestForegroundPermissionsAsync();
  if (fg.status !== 'granted') return false;
  // "Always" is nice to have; "While using" still works for a run started in the app.
  await Location.requestBackgroundPermissionsAsync().catch(() => null);
  return true;
}

export async function startGps() {
  if (g.tracking) return;
  const ok = await requestGps();
  if (!ok) return;
  await Location.startLocationUpdatesAsync(TASK, {
    accuracy: Location.Accuracy.BestForNavigation,
    distanceInterval: 3,
    timeInterval: 1000,
    activityType: Location.LocationActivityType.Fitness,
    pausesUpdatesAutomatically: false,
    showsBackgroundLocationIndicator: true,
  });
  set({ tracking: true });
}

export async function stopGps() {
  counting = false;
  if (await TaskManager.isTaskRegisteredAsync(TASK)) await Location.stopLocationUpdatesAsync(TASK).catch(() => {});
  set({ tracking: false, ok: false });
}

export function resetDistance() {
  trail = [];
  last = null;
  set({ distanceM: 0, paceSecPerKm: null });
}

export function setCounting(on: boolean) {
  counting = on;
  if (!on) {
    trail = [];
    set({ paceSecPerKm: null });
  }
}
