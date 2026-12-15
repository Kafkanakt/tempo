import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { C } from '../theme';
import { BigButton, Card, CloseHeader, Row, Stepper } from '../components/ui';
import { ModeId, updateSettings, useStore } from '../store';
import { computeZones } from '../zones';
import { clock, KM_PER_MI } from '../format';

const meters = (v: number) => `${v.toLocaleString()} m`;

export function Setup({ mode, onClose, onContinue }: { mode: ModeId; onClose: () => void; onContinue: () => void }) {
  const s = useStore((x) => x.settings);
  const unitMul = s.units === 'km' ? 1 : KM_PER_MI;

  let title = 'Coaching Settings';
  let body: React.ReactNode = null;

  if (mode === 'zone2') {
    const zones = computeZones(s);
    body = (
      <Card>
        <Row label="Target zone">
          <Stepper value={s.zone2.target} step={1} min={1} max={5} format={(v) => `Zone ${v}`} onChange={(v) => updateSettings({ zone2: { target: v } })} />
        </Row>
        <Row label="Heart rate" last>
          <Text style={{ color: C.text, fontSize: 17, fontWeight: '600' }}>
            {zones[s.zone2.target - 1].min} – {zones[s.zone2.target - 1].max} bpm
          </Text>
        </Row>
      </Card>
    );
  }

  if (mode === 'race') {
    const r = s.race;
    const p = Math.round(r.paceSecPerKm * unitMul);
    body = (
      <Card>
        <Row label="Pace">
          <Stepper value={p} step={5} min={150} max={900} format={(v) => `${clock(v)}/${s.units}`} onChange={(v) => updateSettings({ race: { ...r, paceSecPerKm: v / unitMul } })} />
        </Row>
        <Row label="Range">
          <Stepper value={r.rangeSec} step={5} min={5} max={60} format={(v) => `${clock(p - v)} – ${clock(p + v)}`} onChange={(v) => updateSettings({ race: { ...r, rangeSec: v } })} />
        </Row>
        <Row label="Coach every" last>
          <Stepper value={r.everyM} step={100} min={200} max={2000} format={meters} onChange={(v) => updateSettings({ race: { ...r, everyM: v } })} />
        </Row>
      </Card>
    );
  }

  if (mode === 'speed') {
    title = 'Interval Protocol';
    const x = s.speed;
    body = (
      <Card>
        <View style={{ padding: 18, flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 0.5, borderBottomColor: C.border }}>
          <Text style={{ color: C.text, fontSize: 20, fontWeight: '700' }}>Intervals</Text>
          <Text style={{ color: C.muted, fontSize: 17 }}>{((x.repM * x.rounds) / 1000).toFixed(1)} km of reps</Text>
        </View>
        <Row label="Rep distance">
          <Stepper value={x.repM} step={100} min={200} max={3000} format={meters} onChange={(v) => updateSettings({ speed: { ...x, repM: v } })} />
        </Row>
        <Row label="Rest">
          <Stepper value={x.restSec} step={15} min={30} max={300} format={clock} onChange={(v) => updateSettings({ speed: { ...x, restSec: v } })} />
        </Row>
        <Row label="Rounds" last>
          <Stepper value={x.rounds} step={1} min={1} max={20} format={String} onChange={(v) => updateSettings({ speed: { ...x, rounds: v } })} />
        </Row>
      </Card>
    );
  }

  if (mode === 'vo2') {
    title = 'Interval Protocol';
    const x = s.vo2;
    const total = x.workSec * x.rounds + x.restSec * (x.rounds - 1);
    const isNorwegian = x.workSec === 240 && x.restSec === 180 && x.rounds === 4;
    body = (
      <>
        <Card style={{ marginBottom: 12 }}>
          <Row label={isNorwegian ? '🔥 Norwegian 4×4' : 'Custom'} last onPress={() => updateSettings({ vo2: { workSec: 240, restSec: 180, rounds: 4 } })}>
            {isNorwegian ? <Text style={{ color: C.orange, fontSize: 20, fontWeight: '700' }}>✓</Text> : <Text style={{ color: C.muted }}>Reset to 4×4</Text>}
          </Row>
        </Card>
        <Card>
          <View style={{ padding: 18, flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 0.5, borderBottomColor: C.border }}>
            <Text style={{ color: C.text, fontSize: 20, fontWeight: '700' }}>Intervals</Text>
            <Text style={{ color: C.muted, fontSize: 17 }}>{clock(total)}</Text>
          </View>
          <Row label="Work">
            <Stepper value={x.workSec} step={15} min={30} max={600} format={clock} onChange={(v) => updateSettings({ vo2: { ...x, workSec: v } })} />
          </Row>
          <Row label="Rest">
            <Stepper value={x.restSec} step={15} min={15} max={600} format={clock} onChange={(v) => updateSettings({ vo2: { ...x, restSec: v } })} />
          </Row>
          <Row label="Rounds" last>
            <Stepper value={x.rounds} step={1} min={1} max={12} format={String} onChange={(v) => updateSettings({ vo2: { ...x, rounds: v } })} />
          </Row>
        </Card>
      </>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <CloseHeader title={title} onClose={onClose} />
      <ScrollView contentContainerStyle={{ padding: 20 }}>{body}</ScrollView>
      <View style={{ padding: 20, paddingBottom: 36 }}>
        <BigButton label="Continue" onPress={onContinue} />
      </View>
    </View>
  );
}
