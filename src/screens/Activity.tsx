import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { C, MODE_META, ZONE_COLORS } from '../theme';
import { Card, Header, Row, SectionLabel } from '../components/ui';
import { deleteRun, useStore, Run } from '../store';
import { clock, distance, pace, shortDate } from '../format';

export function Activity({ onOpen }: { onOpen: (id: string) => void }) {
  const runs = useStore((s) => s.runs);
  const [editing, setEditing] = useState(false);
  return (
    <View style={{ flex: 1 }}>
      <Header
        title="Activity"
        right={
          runs.length ? (
            <Pressable onPress={() => setEditing(!editing)} hitSlop={10}>
              <Text style={{ color: C.muted, fontSize: 17 }}>{editing ? 'Done' : 'Edit'}</Text>
            </Pressable>
          ) : null
        }
      />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, paddingBottom: 140 }}>
        {runs.length === 0 ? <Text style={{ color: C.muted, fontSize: 17, textAlign: 'center', marginTop: 80 }}>No runs yet. Your first one shows up here.</Text> : null}
        {runs.map((r) => {
          const meta = MODE_META[r.mode];
          return (
            <Pressable key={r.id} onPress={() => (editing ? null : onOpen(r.id))} style={{ marginBottom: 12 }}>
              <Card style={{ flexDirection: 'row', alignItems: 'center', padding: 16 }}>
                <View style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: meta.color + '26', alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: meta.color, fontSize: 22 }}>♡</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={{ color: C.text, fontSize: 19, fontWeight: '600' }}>{meta.title}</Text>
                  <Text style={{ color: C.muted, fontSize: 15, marginTop: 2 }}>{shortDate(r.startedAt)}</Text>
                </View>
                {editing ? (
                  <Pressable
                    hitSlop={10}
                    onPress={() =>
                      Alert.alert('Delete run?', 'This cannot be undone.', [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Delete', style: 'destructive', onPress: () => deleteRun(r.id) },
                      ])
                    }
                  >
                    <Text style={{ color: C.red, fontSize: 16, fontWeight: '600' }}>Delete</Text>
                  </Pressable>
                ) : (
                  <Text style={{ color: C.muted, fontSize: 17, fontVariant: ['tabular-nums'] }}>{clock(r.durationSec)}</Text>
                )}
              </Card>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

export function RunDetail({ run, onBack }: { run: Run; onBack: () => void }) {
  const units = useStore((s) => s.settings.units);
  const meta = MODE_META[run.mode];
  const avgPace = run.distanceM > 50 ? run.durationSec / (run.distanceM / 1000) : null;
  const totalZ = run.timeInZone.reduce((a, b) => a + b, 0) || 1;
  return (
    <View style={{ flex: 1 }}>
      <Header title={meta.title} onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
        <Text style={{ color: C.muted, fontSize: 16, marginBottom: 12 }}>{shortDate(run.startedAt)}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {[
            ['Time', clock(run.durationSec)],
            ['Distance', distance(run.distanceM, units)],
            ['Avg pace', pace(avgPace, units)],
            ['Avg HR', run.avgHr ? `${run.avgHr} bpm` : '--'],
            ['Max HR', run.maxHr ? `${run.maxHr} bpm` : '--'],
          ].map(([k, v]) => (
            <Card key={k} style={{ padding: 16, width: '47%' }}>
              <Text style={{ color: C.muted, fontSize: 14 }}>{k}</Text>
              <Text style={{ color: C.text, fontSize: 24, fontWeight: '700', marginTop: 4, fontVariant: ['tabular-nums'] }}>{v}</Text>
            </Card>
          ))}
        </View>
        <SectionLabel>TIME IN ZONE</SectionLabel>
        <Card style={{ padding: 18 }}>
          {[5, 4, 3, 2, 1].map((z) => (
            <View key={z} style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 6 }}>
              <Text style={{ color: C.text, width: 64, fontSize: 15 }}>Zone {z}</Text>
              <View style={{ flex: 1, height: 10, backgroundColor: C.cardHi, borderRadius: 5, overflow: 'hidden' }}>
                <View style={{ width: `${(run.timeInZone[z] / totalZ) * 100}%`, height: '100%', backgroundColor: ZONE_COLORS[z] }} />
              </View>
              <Text style={{ color: C.muted, width: 56, textAlign: 'right', fontVariant: ['tabular-nums'] }}>{clock(run.timeInZone[z])}</Text>
            </View>
          ))}
        </Card>
        {run.kmSplits.length ? (
          <>
            <SectionLabel>SPLITS</SectionLabel>
            <Card>
              {run.kmSplits.map((s, i) => (
                <Row key={i} label={`Km ${i + 1}`} last={i === run.kmSplits.length - 1}>
                  <Text style={{ color: C.text, fontSize: 17, fontVariant: ['tabular-nums'] }}>{clock(s)}</Text>
                </Row>
              ))}
            </Card>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}
