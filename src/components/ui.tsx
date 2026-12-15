import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle, TextInput } from 'react-native';
import { C } from '../theme';

export function Screen({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[{ flex: 1, backgroundColor: C.bg }, style]}>{children}</View>;
}

export function Header({ title, onBack, right }: { title: string; onBack?: () => void; right?: React.ReactNode }) {
  return (
    <View style={st.header}>
      <View style={{ width: 48 }}>
        {onBack ? (
          <Pressable onPress={onBack} style={st.iconBtn} hitSlop={8}>
            <Text style={st.iconTxt}>‹</Text>
          </Pressable>
        ) : null}
      </View>
      <Text style={st.headerTitle}>{title}</Text>
      <View style={{ width: 48, alignItems: 'flex-end' }}>{right}</View>
    </View>
  );
}

export function CloseHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <View style={st.header}>
      <Pressable onPress={onClose} style={st.iconBtn} hitSlop={8}>
        <Text style={[st.iconTxt, { fontSize: 22 }]}>✕</Text>
      </Pressable>
      <Text style={st.headerTitle}>{title}</Text>
      <View style={{ width: 48 }} />
    </View>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[st.card, style]}>{children}</View>;
}

export function SectionLabel({ children }: { children: string }) {
  return <Text style={st.section}>{children}</Text>;
}

export function Row({ label, children, last, onPress }: { label: string; children?: React.ReactNode; last?: boolean; onPress?: () => void }) {
  const body = (
    <View style={[st.row, !last && st.rowBorder]}>
      <Text style={st.rowLabel}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>{children}</View>
    </View>
  );
  return onPress ? <Pressable onPress={onPress}>{body}</Pressable> : body;
}

export function Pill({ children }: { children: React.ReactNode }) {
  return (
    <View style={st.pill}>
      <Text style={st.pillTxt}>{children}</Text>
    </View>
  );
}

/** − value + control */
export function Stepper({ value, onChange, step, min, max, format }: { value: number; onChange: (v: number) => void; step: number; min: number; max: number; format: (v: number) => string }) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Pressable onPress={() => onChange(clamp(value - step))} style={st.stepBtn} hitSlop={6}>
        <Text style={st.stepTxt}>−</Text>
      </Pressable>
      <Pill>{format(value)}</Pill>
      <Pressable onPress={() => onChange(clamp(value + step))} style={st.stepBtn} hitSlop={6}>
        <Text style={st.stepTxt}>+</Text>
      </Pressable>
    </View>
  );
}

export function NumberBox({ value, onChange, min, max }: { value: number; onChange: (v: number) => void; min: number; max: number }) {
  const [txt, setTxt] = React.useState(String(value));
  React.useEffect(() => setTxt(String(value)), [value]);
  return (
    <TextInput
      value={txt}
      onChangeText={setTxt}
      onEndEditing={() => {
        const n = parseInt(txt, 10);
        if (!isNaN(n)) onChange(Math.min(max, Math.max(min, n)));
        else setTxt(String(value));
      }}
      keyboardType="number-pad"
      returnKeyType="done"
      style={st.numBox}
      selectTextOnFocus
    />
  );
}

export function BigButton({ label, onPress, color = C.orange, outline }: { label: string; onPress: () => void; color?: string; outline?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        st.bigBtn,
        outline ? { borderWidth: 1.5, borderColor: C.dim, backgroundColor: 'transparent' } : { backgroundColor: color },
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text style={st.bigBtnTxt}>{label}</Text>
    </Pressable>
  );
}

export const st = StyleSheet.create({
  header: { height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  headerTitle: { color: C.text, fontSize: 20, fontWeight: '700' },
  iconBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  iconTxt: { color: C.muted, fontSize: 30, marginTop: -3 },
  card: { backgroundColor: C.card, borderRadius: 22, borderWidth: 1, borderColor: C.border, overflow: 'hidden' },
  section: { color: C.muted, fontSize: 13, fontWeight: '700', letterSpacing: 1.5, marginTop: 24, marginBottom: 10, marginLeft: 4 },
  row: { minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18 },
  rowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.border },
  rowLabel: { color: C.muted, fontSize: 17 },
  pill: { backgroundColor: C.cardHi, borderRadius: 10, borderWidth: 1, borderColor: C.border, paddingHorizontal: 12, paddingVertical: 6, minWidth: 64, alignItems: 'center' },
  pillTxt: { color: C.text, fontSize: 17, fontWeight: '600', fontVariant: ['tabular-nums'] },
  stepBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: C.cardHi, alignItems: 'center', justifyContent: 'center' },
  stepTxt: { color: C.text, fontSize: 20, marginTop: -2 },
  numBox: { backgroundColor: C.cardHi, borderRadius: 10, borderWidth: 1, borderColor: C.border, color: C.text, fontSize: 18, fontWeight: '600', paddingHorizontal: 12, paddingVertical: 6, minWidth: 64, textAlign: 'center' },
  bigBtn: { height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  bigBtnTxt: { color: C.text, fontSize: 20, fontWeight: '700' },
});
