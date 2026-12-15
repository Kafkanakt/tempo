import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

export type Units = 'km' | 'mi';
export type ZoneMethod = 'hrr' | 'max';
export type ModeId = 'zone2' | 'race' | 'speed' | 'vo2';

export type Settings = {
  units: Units;
  restingHr: number;
  maxHr: number;
  zoneMethod: ZoneMethod;
  deviceId: string | null;
  deviceName: string | null;
  zone2: { target: number };
  race: { paceSecPerKm: number; rangeSec: number; everyM: number };
  speed: { repM: number; restSec: number; rounds: number };
  vo2: { workSec: number; restSec: number; rounds: number };
};

export type Run = {
  id: string;
  mode: ModeId;
  startedAt: number;
  durationSec: number;
  distanceM: number;
  avgHr: number | null;
  maxHr: number | null;
  timeInZone: number[]; // seconds in zone 0..5
  kmSplits: number[]; // seconds per km
};

export const DEFAULT_SETTINGS: Settings = {
  units: 'km',
  restingHr: 55,
  maxHr: 195,
  zoneMethod: 'hrr',
  deviceId: null,
  deviceName: null,
  zone2: { target: 2 },
  race: { paceSecPerKm: 390, rangeSec: 10, everyM: 400 },
  speed: { repM: 1000, restSec: 90, rounds: 6 },
  vo2: { workSec: 240, restSec: 180, rounds: 4 },
};

type State = { settings: Settings; runs: Run[]; loaded: boolean };
let state: State = { settings: DEFAULT_SETTINGS, runs: [], loaded: false };
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function getState() {
  return state;
}

export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => select(state));
}

const KEY_SETTINGS = 'tempo.settings.v1';
const KEY_RUNS = 'tempo.runs.v1';

export async function loadStore() {
  try {
    const [s, r] = await Promise.all([AsyncStorage.getItem(KEY_SETTINGS), AsyncStorage.getItem(KEY_RUNS)]);
    const saved = s ? (JSON.parse(s) as Partial<Settings>) : {};
    state = {
      settings: { ...DEFAULT_SETTINGS, ...saved },
      runs: r ? (JSON.parse(r) as Run[]) : [],
      loaded: true,
    };
  } catch {
    state = { ...state, loaded: true };
  }
  emit();
}

export function updateSettings(patch: Partial<Settings>) {
  state = { ...state, settings: { ...state.settings, ...patch } };
  emit();
  AsyncStorage.setItem(KEY_SETTINGS, JSON.stringify(state.settings)).catch(() => {});
}

export function addRun(run: Run) {
  state = { ...state, runs: [run, ...state.runs] };
  emit();
  AsyncStorage.setItem(KEY_RUNS, JSON.stringify(state.runs)).catch(() => {});
}

export function deleteRun(id: string) {
  state = { ...state, runs: state.runs.filter((r) => r.id !== id) };
  emit();
  AsyncStorage.setItem(KEY_RUNS, JSON.stringify(state.runs)).catch(() => {});
}
