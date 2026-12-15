import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { C, MODE_META } from '../theme';
import { ARTICLES } from '../content';
import { Header } from '../components/ui';
import type { ModeId } from '../store';

export function Fundamentals({ onOpen }: { onOpen: (m: ModeId) => void }) {
  return (
    <View style={{ flex: 1 }}>
      <Header title="Fundamentals" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, paddingBottom: 140 }}>
        {(Object.keys(MODE_META) as ModeId[]).map((m) => {
          const meta = MODE_META[m];
          return (
            <Pressable key={m} onPress={() => onOpen(m)} style={{ marginBottom: 14 }}>
              <View style={{ borderRadius: 26, borderWidth: 1, borderColor: C.border, backgroundColor: C.card, overflow: 'hidden' }}>
                <View style={{ height: 150, backgroundColor: meta.color, opacity: 0.9, justifyContent: 'flex-end', padding: 22 }}>
                  <Text style={{ color: '#0E1018', fontSize: 52, fontWeight: '900', letterSpacing: -2 }}>{meta.title}.</Text>
                </View>
                <View style={{ padding: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={{ color: C.muted, fontSize: 16, flex: 1, paddingRight: 12 }}>{ARTICLES[m].tagline}</Text>
                  <Text style={{ color: C.muted, fontSize: 24 }}>›</Text>
                </View>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

export function Article({ mode, onBack, onStart }: { mode: ModeId; onBack: () => void; onStart: () => void }) {
  const meta = MODE_META[mode];
  const a = ARTICLES[mode];
  return (
    <View style={{ flex: 1 }}>
      <Header title={meta.title} onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 60 }}>
        <Text style={{ color: meta.color, fontSize: 14, fontWeight: '700', letterSpacing: 2.5 }}>{meta.kicker}</Text>
        <Text style={{ color: C.text, fontSize: 26, fontWeight: '800', marginTop: 8, marginBottom: 8 }}>{a.tagline}</Text>
        {a.sections.map((s) => (
          <View key={s.h} style={{ marginTop: 20 }}>
            <Text style={{ color: C.text, fontSize: 19, fontWeight: '700', marginBottom: 6 }}>{s.h}</Text>
            <Text style={{ color: '#C7CAD4', fontSize: 17, lineHeight: 25 }}>{s.p}</Text>
          </View>
        ))}
        <Pressable onPress={onStart} style={{ marginTop: 32, height: 60, borderRadius: 30, backgroundColor: C.orange, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: C.text, fontSize: 18, fontWeight: '700' }}>Start {meta.title}</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
