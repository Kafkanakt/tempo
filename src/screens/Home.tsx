import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { C, MODE_META } from '../theme';
import { ModeIcon } from '../components/Ring';
import { useHr } from '../hr';
import type { ModeId } from '../store';

export function Home({ onMode, onSettings, onHr }: { onMode: (m: ModeId) => void; onSettings: () => void; onHr: () => void }) {
  const status = useHr((h) => h.status);
  const connected = status === 'connected';
  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 140 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <Text style={{ color: C.text, fontSize: 44, fontWeight: '900', letterSpacing: -2 }}>
          Tem<Text style={{ color: C.orange }}>po</Text>
        </Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Pressable onPress={onHr} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 48, paddingHorizontal: 16, borderRadius: 16, backgroundColor: C.card, borderWidth: 1, borderColor: C.border }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: connected ? C.green : C.dim }} />
            <Text style={{ color: C.muted, fontSize: 17, fontWeight: '600' }}>{connected ? 'HR' : 'No HR'}</Text>
          </Pressable>
          <Pressable onPress={onSettings} style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: C.card, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: C.muted, fontSize: 22 }}>⚙︎</Text>
          </Pressable>
        </View>
      </View>
      {(Object.keys(MODE_META) as ModeId[]).map((m) => {
        const meta = MODE_META[m];
        return (
          <Pressable key={m} onPress={() => onMode(m)} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, marginBottom: 14 })}>
            <View style={{ backgroundColor: C.card, borderRadius: 26, borderWidth: 1, borderColor: C.border, padding: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: meta.color, fontSize: 14, fontWeight: '700', letterSpacing: 2.5 }}>{meta.kicker}</Text>
                <Text style={{ color: C.text, fontSize: 46, fontWeight: '900', letterSpacing: -2, marginTop: 8 }}>
                  {meta.title}
                  <Text style={{ color: meta.color }}>.</Text>
                </Text>
              </View>
              <ModeIcon mode={m} color={meta.color} />
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
