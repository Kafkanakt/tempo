import { useSyncExternalStore } from 'react';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { getState, addRun, ModeId, Run, Settings } from './store';
import { computeZones, zoneOf, Zone } from './zones';
import { liveBpm, autoConnect } from './hr';
import { getGps, startGps, stopGps, resetDistance, setCounting } from './gps';
import { initAudio, say } from './coach';
import { spokenPace, spokenTime, KM_PER_MI } from './format';

export type Segment = { kind: 'work' | 'rest'; round: number; total: number; byDistance: boolean; amount: number }; // amount: m or sec
export type Phase = 'ready' | 'running' | 'paused' | 'done';

type W = {
  mode: ModeId | null;
  phase: Phase;
  elapsed: number;
  segIndex: number;
  segElapsed: number;
  segStartDist: number;
  segments: Segment[];
  zone: number;
  hrSum: number;
  hrCount: number;
  hrMax: number;
  timeInZone: number[];
  kmSplits: number[];
  savedRunId: string | null;
};

const fresh = (): W => ({
  mode: null,
  phase: 'ready',
  elapsed: 0,
  segIndex: 0,
  segElapsed: 0,
  segStartDist: 0,
  segments: [],
  zone: 0,
  hrSum: 0,
  hrCount: 0,
  hrMax: 0,
  timeInZone: [0, 0, 0, 0, 0, 0],
  kmSplits: [],
  savedRunId: null,
});

let w: W = fresh();
const listeners = new Set<() => void>();
const set = (p: Partial<W>) => {
  w = { ...w, ...p };
  listeners.forEach((l) => l());
};
export const getWorkout = () => w;
export function useWorkout<T>(select: (x: W) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => select(w),
  );
}

// ---- coaching memory (not rendered) ----
let timer: ReturnType<typeof setInterval> | null = null;
let lastCueAt = -999;
let outOfZoneFor = 0;
let cuedOutOfZone = false;
let nextCoachDist = 0;
let lastCoachMark = { t: 0, d: 0 };
let nextKm = 1000;
let lastKmMark = 0;
let nextStatusDist = 1000;
let pushedThisInterval = false;
let halfwayCued = false;

function buildSegments(mode: ModeId, s: Settings): Segment[] {
  const segs: Segment[] = [];
  if (mode === 'speed') {
    for (let r = 1; r <= s.speed.rounds; r++) {
      segs.push({ kind: 'work', round: r, total: s.speed.rounds, byDistance: true, amount: s.speed.repM });
      if (r < s.speed.rounds) segs.push({ kind: 'rest', round: r, total: s.speed.rounds, byDistance: false, amount: s.speed.restSec });
    }
  }
  if (mode === 'vo2') {
    for (let r = 1; r <= s.vo2.rounds; r++) {
      segs.push({ kind: 'work', round: r, total: s.vo2.rounds, byDistance: false, amount: s.vo2.workSec });
      if (r < s.vo2.rounds) segs.push({ kind: 'rest', round: r, total: s.vo2.rounds, byDistance: false, amount: s.vo2.restSec });
    }
  }
  return segs;
}

export function prepare(mode: ModeId) {
  if (timer) clearInterval(timer);
  timer = null;
  w = fresh();
  set({ mode, segments: buildSegments(mode, getState().settings) });
  autoConnect();
  startGps(); // warm GPS up while you stretch
}

export async function start() {
  if (!w.mode) return;
  await initAudio();
  const s = getState().settings;
  resetDistance();
  setCounting(true);
  await activateKeepAwakeAsync('run').catch(() => {});
  lastCueAt = -999;
  outOfZoneFor = 0;
  cuedOutOfZone = false;
  nextCoachDist = s.race.everyM;
  lastCoachMark = { t: 0, d: 0 };
  nextKm = 1000;
  lastKmMark = 0;
  nextStatusDist = s.units === 'km' ? 1000 : KM_PER_MI * 1000;
  pushedThisInterval = false;
  halfwayCued = false;
  set({ phase: 'running', segStartDist: 0 });
  announceStart(s);
  timer = setInterval(tick, 1000);
}

export function pause() {
  if (w.phase !== 'running') return;
  setCounting(false);
  set({ phase: 'paused' });
  say('Paused.');
}

export function resume() {
  if (w.phase !== 'paused') return;
  setCounting(true);
  set({ phase: 'running' });
  say('Resumed.');
}

/** Ends the run, saves it (if it was longer than 30 s) and returns the run id. */
export async function finish(): Promise<string | null> {
  if (timer) clearInterval(timer);
  timer = null;
  setCounting(false);
  deactivateKeepAwake('run');
  const dist = getGps().distanceM;
  await stopGps();
  let id: string | null = null;
  if (w.mode && w.elapsed >= 30) {
    id = String(Date.now());
    const run: Run = {
      id,
      mode: w.mode,
      startedAt: Date.now() - w.elapsed * 1000,
      durationSec: w.elapsed,
      distanceM: dist,
      avgHr: w.hrCount ? Math.round(w.hrSum / w.hrCount) : null,
      maxHr: w.hrMax || null,
      timeInZone: w.timeInZone,
      kmSplits: w.kmSplits,
    };
    addRun(run);
  }
  set({ phase: 'done', savedRunId: id });
  return id;
}

export function abandon() {
  if (timer) clearInterval(timer);
  timer = null;
  setCounting(false);
  deactivateKeepAwake('run');
  stopGps();
  w = fresh();
  listeners.forEach((l) => l());
}

function cue(text: string, minGap = 0) {
  if (w.elapsed - lastCueAt < minGap) return;
  lastCueAt = w.elapsed;
  say(text);
}

function announceStart(s: Settings) {
  switch (w.mode) {
    case 'zone2':
      return cue(`Zone ${s.zone2.target} run. Keep your heart rate between ${zonesNow()[s.zone2.target - 1].min} and ${zonesNow()[s.zone2.target - 1].max}.`);
    case 'race':
      return cue(`Pace run. Target ${spokenPace(s.race.paceSecPerKm, s.units)}.`);
    case 'speed':
      return cue(`Speedwork. ${s.speed.rounds} reps of ${s.speed.repM} meters. Rep 1. Go.`);
    case 'vo2':
      return cue(`V O 2 max. ${s.vo2.rounds} rounds of ${spokenTime(s.vo2.workSec)}. Round 1. Go hard.`);
  }
}

function zonesNow(): Zone[] {
  return computeZones(getState().settings);
}

function tick() {
  if (w.phase !== 'running') return;
  const s = getState().settings;
  const zones = zonesNow();
  const bpm = liveBpm();
  const zone = zoneOf(bpm, zones);
  const dist = getGps().distanceM;
  const elapsed = w.elapsed + 1;

  const tiz = w.timeInZone.slice();
  tiz[zone] += 1;
  const patch: Partial<W> = { elapsed, zone, timeInZone: tiz, segElapsed: w.segElapsed + 1 };
  if (bpm != null) {
    patch.hrSum = w.hrSum + bpm;
    patch.hrCount = w.hrCount + 1;
    patch.hrMax = Math.max(w.hrMax, bpm);
  }
  // km splits for history
  if (dist >= nextKm) {
    patch.kmSplits = [...w.kmSplits, elapsed - lastKmMark];
    lastKmMark = elapsed;
    nextKm += 1000;
  }
  set(patch);

  if (w.mode === 'zone2') coachZone(bpm, zones[s.zone2.target - 1], s.zone2.target);
  if (w.mode === 'zone2' && dist >= nextStatusDist) {
    nextStatusDist += s.units === 'km' ? 1000 : KM_PER_MI * 1000;
    const n = Math.round(dist / (s.units === 'km' ? 1000 : KM_PER_MI * 1000));
    cue(`${n} ${s.units === 'km' ? 'kilometer' : 'mile'}${n === 1 ? '' : 's'}. Time ${spokenTime(elapsed)}.${bpm ? ` Heart rate ${bpm}.` : ''}`);
  }
  if (w.mode === 'race') coachPace(dist, s);
  if (w.mode === 'speed' || w.mode === 'vo2') coachIntervals(dist, bpm, zones);
}

function coachZone(bpm: number | null, target: Zone, n: number) {
  if (bpm == null) return;
  if (bpm < target.min || bpm > target.max) {
    outOfZoneFor += 1;
    const high = bpm > target.max;
    // react faster to going too hard than too easy
    if (outOfZoneFor >= (high ? 8 : 15)) {
      cue(high ? `Slow down. Heart rate ${bpm}.` : `Pick it up. Heart rate ${bpm}.`, 25);
      cuedOutOfZone = true;
    }
  } else {
    if (cuedOutOfZone) cue(`Back in zone ${n}.`, 5);
    outOfZoneFor = 0;
    cuedOutOfZone = false;
  }
}

function coachPace(dist: number, s: Settings) {
  if (dist < nextCoachDist) return;
  const segM = dist - lastCoachMark.d;
  const segT = w.elapsed - lastCoachMark.t;
  lastCoachMark = { t: w.elapsed, d: dist };
  nextCoachDist = dist + s.race.everyM;
  if (segM < 50) return;
  const p = segT / (segM / 1000);
  const { paceSecPerKm: target, rangeSec } = s.race;
  const verdict = p > target + rangeSec ? 'Speed up.' : p < target - rangeSec ? 'Ease off.' : 'On target.';
  cue(`Pace ${spokenPace(p, s.units)}. ${verdict}`);
}

function coachIntervals(dist: number, bpm: number | null, zones: Zone[]) {
  const seg = w.segments[w.segIndex];
  if (!seg) return;
  const progress = seg.byDistance ? dist - w.segStartDist : w.segElapsed;
  const remaining = seg.amount - progress;

  if (!halfwayCued && seg.kind === 'work' && progress >= seg.amount / 2) {
    halfwayCued = true;
    cue('Halfway.');
  }
  if (!seg.byDistance && remaining === 10 && seg.amount > 20) cue(seg.kind === 'rest' ? '10 seconds. Get ready.' : '10 seconds left. Finish strong.');
  // VO2: after 90 s of work, if you're still under zone 4, push
  if (w.mode === 'vo2' && seg.kind === 'work' && !pushedThisInterval && w.segElapsed >= 90 && bpm != null && bpm < zones[3].min) {
    pushedThisInterval = true;
    cue(`Push harder. Heart rate ${bpm}. Get into zone 4.`);
  }

  if (remaining <= 0) {
    const nextIdx = w.segIndex + 1;
    const next = w.segments[nextIdx];
    halfwayCued = false;
    pushedThisInterval = false;
    if (!next) {
      const lastWork = seg.byDistance ? ` Last rep ${spokenTime(w.segElapsed)}.` : '';
      cue(`Workout complete.${lastWork} Great work. Cool down with an easy jog, then tap end.`);
      set({ segIndex: nextIdx, segElapsed: 0, segStartDist: dist });
      return;
    }
    if (next.kind === 'rest') {
      const repTime = seg.byDistance ? ` Rep time ${spokenTime(w.segElapsed)}.` : '';
      cue(`Rest.${repTime} ${spokenTime(next.amount)} easy.`);
    } else {
      cue(`${w.mode === 'speed' ? 'Rep' : 'Round'} ${next.round} of ${next.total}. Go.`);
    }
    set({ segIndex: nextIdx, segElapsed: 0, segStartDist: dist });
  }
}
