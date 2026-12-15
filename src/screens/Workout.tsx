import React, { useEffect } from 'react';
import { Alert, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { C, MODE_META, ZONE_COLORS } from '../theme';
import { BigButton } from '../components/ui';
import { ZoneRing } from '../components/Ring';
import { useStore, ModeId } from '../store';
import { computeZones, zoneOf } from '../zones';
import { useHr } from '../hr';
import { useGps } from '../gps';
import { abandon, finish, getWorkout, pause, prepare, resume, start, useWorkout } from '../workout';
import { clock, distance, pace } from '../format';

export function Workout({ mode, onExit, onDone, onHr }: { mode: ModeId; onExit: () => void; onDone: (runId: string | null) => void; onHr: () => void }) {
  const { width } = useWindowDimensions();
  const settings = useStore((s) => s.settings);
  const zones = computeZones(settings);
  const bpm = useHr((h) => (h.status === 'connected' ? h.bpm : null));
  const hrStatus = useHr((h) => h.status);
  const gpsOk = useGps((g) => g.ok);
  const dist = useGps((g) => g.distanceM);
  const livePace = useGps((g) => g.paceSecPerKm);
  const w = useWorkout((x) => x);
  const meta = MODE_META[mode];

  useEffect(() => {
    // Don't reset a run in progress when coming back from the HR screen.
    const cur = getWorkout();
    if (cur.mode !== mode || cur.phase === 'done') prepare(mode);
  }, [mode]);

  const zone = zoneOf(bpm, zones);
  const target = mode === 'zone2' ? settings.zone2.target : mode === 'vo2' ? 4 : undefined;
  const seg = w.segments[w.segIndex];
  const intervalsDone = w.segments.length > 0 && !seg;

  const segText = () => {
    if (!seg) return intervalsDone ? 'Intervals done · cool down' : null;
    const label = seg.kind === 'work' ? `${mode === 'speed' ? 'Rep' : 'Round'} ${seg.round}/${seg.total}` : 'Rest';
    const left = seg.byDistance ? `${Math.max(0, Math.round(seg.amount - (dist - w.segStartDist)))} m left` : `${clock(seg.amount - w.segElapsed)} left`;
    return `${label} · ${left}`;
  };

  const exit = () => {
    if (w.phase === 'ready') {
      abandon();
      onExit();
      return;
    }
    Alert.alert('End run?', 'Save it to your activity or throw it away.', [
      { text: 'Keep going', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: () => { abandon(); onExit(); } },
      { text: 'Save', onPress: async () => onDone(await finish()) },
    ]);
  };

  const ringSize = Math.min(width - 60, 360);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 }}>
        <Pressable onPress={exit} style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: C.muted, fontSize: 22 }}>✕</Text>
        </Pressable>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable onPress={onHr} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, height: 36, borderRadius: 12, backgroundColor: C.card, borderWidth: 1, borderColor: C.border }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: hrStatus === 'connected' ? C.green : C.red }} />
            <Text style={{ color: C.text, fontSize: 15 }}>HR</Text>
          </Pressable>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, height: 36, borderRadius: 12, backgroundColor: C.card, borderWidth: 1, borderColor: C.border }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: gpsOk ? C.green : C.yellow }} />
            <Text style={{ color: C.text, fontSize: 15 }}>GPS</Text>
          </View>
        </View>
      </View>

      <View style={{ alignItems: 'center', marginTop: 12 }}>
        <View style={{ width: ringSize, height: ringSize, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ position: 'absolute' }}>
            <ZoneRing size={ringSize} zones={zones} bpm={bpm} activeZone={zone} target={target} />
          </View>
          <Text style={{ color: C.text, fontSize: 96, fontWeight: '800', fontVariant: ['tabular-nums'] }}>{bpm ?? '--'}</Text>
          <Text style={{ color: ZONE_COLORS[zone] ?? C.muted, fontSize: 30, fontWeight: '700', marginTop: -4 }}>♥ Zone {zone}</Text>
        </View>

        <View style={{ marginTop: 4, paddingHorizontal: 22, height: 52, borderRadius: 26, borderWidth: 1.5, borderColor: C.dim, flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ color: meta.color, fontSize: 18, fontWeight: '700' }}>{meta.title}</Text>
          {mode === 'zone2' ? <Text style={{ color: C.muted, fontSize: 16 }}>  ·  target zone {settings.zone2.target}</Text> : null}
          {mode === 'race' ? <Text style={{ color: C.muted, fontSize: 16 }}>  ·  {pace(settings.race.paceSecPerKm, settings.units)}</Text> : null}
        </View>
        {segText() ? <Text style={{ color: C.text, fontSize: 20, fontWeight: '600', marginTop: 14 }}>{segText()}</Text> : null}
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 24, paddingHorizontal: 12 }}>
        {[
          ['TIME', clock(w.elapsed)],
          ['DISTANCE', distance(dist, settings.units)],
          ['PACE', pace(livePace, settings.units)],
        ].map(([k, v]) => (
          <View key={k} style={{ alignItems: 'center', flex: 1 }}>
            <Text style={{ color: C.muted, fontSize: 12, fontWeight: '700', letterSpacing: 1.5 }}>{k}</Text>
            <Text style={{ color: C.text, fontSize: 22, fontWeight: '700', marginTop: 4, fontVariant: ['tabular-nums'] }}>{v}</Text>
          </View>
        ))}
      </View>

      <View style={{ flex: 1 }} />
      <View style={{ padding: 20, paddingBottom: 40, gap: 12 }}>
        {w.phase === 'ready' ? (
          <>
            {hrStatus !== 'connected' ? <Text style={{ color: C.muted, textAlign: 'center' }}>Heart rate not connected. Tap HR above, or start anyway.</Text> : null}
            <BigButton label="▶  Start training" onPress={start} />
          </>
        ) : w.phase === 'running' ? (
          <BigButton label="Pause" onPress={pause} outline />
        ) : w.phase === 'paused' ? (
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <BigButton label="Resume" onPress={resume} color={C.green} />
            </View>
            <View style={{ flex: 1 }}>
              <BigButton label="End" onPress={async () => onDone(await finish())} />
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}
