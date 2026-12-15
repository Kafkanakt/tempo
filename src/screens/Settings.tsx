import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { C, ZONE_COLORS } from '../theme';
import { Card, Header, NumberBox, Row, SectionLabel } from '../components/ui';
import { updateSettings, useStore } from '../store';
import { computeZones } from '../zones';
import { connect, forget, startScan, stopScan, useHr } from '../hr';

export function SettingsScreen({ onBack, onHr }: { onBack: () => void; onHr: () => void }) {
  const s = useStore((x) => x.settings);
  return (
    <View style={{ flex: 1 }}>
      <Header title="Settings" onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
        <SectionLabel>HEART RATE</SectionLabel>
        <Card>
          <Row label="HR monitor & zones" last onPress={onHr}>
            <Text style={{ color: C.text, fontSize: 16 }}>{s.deviceName ?? 'Not set'}</Text>
            <Text style={{ color: C.muted, fontSize: 22 }}>›</Text>
          </Row>
        </Card>
        <SectionLabel>UNITS</SectionLabel>
        <Card>
          {(['km', 'mi'] as const).map((u, i) => (
            <Row key={u} label={u === 'km' ? 'Kilometers' : 'Miles'} last={i === 1} onPress={() => updateSettings({ units: u })}>
              {s.units === u ? <Text style={{ color: C.orange, fontSize: 22, fontWeight: '700' }}>✓</Text> : null}
            </Row>
          ))}
        </Card>
        <SectionLabel>ABOUT</SectionLabel>
        <Card style={{ padding: 18 }}>
          <Text style={{ color: C.muted, fontSize: 15, lineHeight: 22 }}>
            Tempo is PB's personal running coach. Runs are stored on this phone only. Voice cues lower your music while they play.
          </Text>
        </Card>
      </ScrollView>
    </View>
  );
}

export function HrMonitor({ onBack }: { onBack: () => void }) {
  const s = useStore((x) => x.settings);
  const hr = useHr((h) => h);
  const zones = computeZones(s);
  React.useEffect(() => () => stopScan(), []);
  const connected = hr.status === 'connected';
  return (
    <View style={{ flex: 1 }}>
      <Header title="HR Monitor" onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        <Card style={{ padding: 20, flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: connected ? '#1F3B30' : C.cardHi, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: connected ? C.green : C.muted, fontSize: 24 }}>♥</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={{ color: C.text, fontSize: 19, fontWeight: '600' }}>{connected ? hr.deviceName : s.deviceName ?? 'No monitor'}</Text>
            <Text style={{ color: C.muted, fontSize: 14, marginTop: 2 }}>
              {hr.status === 'connected' ? 'Connected' : hr.status === 'connecting' ? 'Connecting…' : hr.status === 'scanning' ? 'Searching…' : hr.status === 'bluetooth-off' ? 'Bluetooth is off' : 'Not connected'}
            </Text>
          </View>
          {connected && hr.bpm ? (
            <Text style={{ color: C.text, fontSize: 40, fontWeight: '800' }}>
              {hr.bpm}
              <Text style={{ color: C.muted, fontSize: 16, fontWeight: '500' }}> bpm</Text>
            </Text>
          ) : null}
        </Card>

        {!connected ? (
          <Pressable onPress={() => startScan(s.deviceId ?? undefined)} style={{ marginTop: 12, height: 52, borderRadius: 26, backgroundColor: C.orange, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: C.text, fontSize: 17, fontWeight: '700' }}>{hr.status === 'scanning' ? 'Searching…' : 'Find heart rate monitor'}</Text>
          </Pressable>
        ) : (
          <Pressable onPress={forget} style={{ marginTop: 12, alignSelf: 'center', padding: 8 }}>
            <Text style={{ color: C.muted, fontSize: 15 }}>Forget this monitor</Text>
          </Pressable>
        )}
        {hr.error ? <Text style={{ color: C.red, marginTop: 8, textAlign: 'center' }}>{hr.error}</Text> : null}

        {!connected && hr.found.length ? (
          <Card style={{ marginTop: 12 }}>
            {hr.found.map((d, i) => (
              <Row key={d.id} label={d.name} last={i === hr.found.length - 1} onPress={() => connect(d.id, d.name)}>
                <Text style={{ color: C.orange, fontSize: 16, fontWeight: '600' }}>Connect</Text>
              </Row>
            ))}
          </Card>
        ) : null}

        {!connected ? (
          <Text style={{ color: C.muted, fontSize: 14, lineHeight: 20, marginTop: 12 }}>
            On the Fitbit Air, turn on heart rate sharing first (and Extended Pairing if it asks). If another app like RunBeat is connected to it, close that app.
          </Text>
        ) : null}

        <SectionLabel>HEART RATE</SectionLabel>
        <Card>
          <Row label="Resting HR">
            <NumberBox value={s.restingHr} min={30} max={110} onChange={(v) => updateSettings({ restingHr: v })} />
            <Text style={{ color: C.muted }}>bpm</Text>
          </Row>
          <Row label="Maximum HR" last>
            <NumberBox value={s.maxHr} min={140} max={230} onChange={(v) => updateSettings({ maxHr: v })} />
            <Text style={{ color: C.muted }}>bpm</Text>
          </Row>
        </Card>

        <SectionLabel>HEART RATE ZONES</SectionLabel>
        <Card>
          <Row label="Calculation" last onPress={() => updateSettings({ zoneMethod: s.zoneMethod === 'hrr' ? 'max' : 'hrr' })}>
            <Text style={{ color: C.text, fontSize: 16, fontWeight: '600' }}>{s.zoneMethod === 'hrr' ? 'Heart Rate Reserve' : '% of Max HR'}</Text>
            <Text style={{ color: C.muted }}>⇅</Text>
          </Row>
          {zones
            .slice()
            .reverse()
            .map((z) => (
              <View key={z.n} style={{ minHeight: 54, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, borderTopWidth: 0.5, borderTopColor: C.border }}>
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: ZONE_COLORS[z.n], marginRight: 12 }} />
                <Text style={{ color: C.text, fontSize: 18, flex: 1 }}>Zone {z.n}</Text>
                <Text style={{ color: C.muted, fontSize: 17, fontVariant: ['tabular-nums'] }}>
                  {z.min} – {z.max} bpm
                </Text>
              </View>
            ))}
        </Card>
      </ScrollView>
    </View>
  );
}
