import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { F, useColors } from './theme';

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const c = useColors();
  return <View style={[s.card, { backgroundColor: c.card, borderColor: c.line }, style]}>{children}</View>;
}

export function H1({ children }: { children: React.ReactNode }) {
  const c = useColors();
  return <Text style={{ fontFamily: F.head, fontSize: 40, lineHeight: 42, color: c.ink }}>{children}</Text>;
}

export function H2({ children, style }: { children: React.ReactNode; style?: object }) {
  const c = useColors();
  return <Text style={[{ fontFamily: F.head, fontSize: 24, color: c.ink, marginBottom: 8 }, style]}>{children}</Text>;
}

export function T({ children, mute, bold, size, style }: { children: React.ReactNode; mute?: boolean; bold?: boolean; size?: number; style?: object }) {
  const c = useColors();
  return <Text style={[{ fontFamily: bold ? F.bodyBold : F.body, fontSize: size ?? (mute ? 14 : 16), color: mute ? c.mute : c.ink }, style]}>{children}</Text>;
}

export function Btn({ label, onPress, on, pri, chip, style, a11y }: { label: string; onPress: () => void; on?: boolean; pri?: boolean; chip?: boolean; style?: ViewStyle; a11y?: string }) {
  const c = useColors();
  const filled = pri || on;
  const bg = chip && on ? c.ink : filled ? c.acc : 'transparent';
  const bc = chip && on ? c.ink : filled ? c.acc : c.line;
  const fg = chip && on ? c.bg : filled ? '#fff' : c.ink;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={a11y ?? label} onPress={onPress}
      style={({ pressed }) => [s.btn, chip && s.chip, { backgroundColor: bg, borderColor: bc, opacity: pressed ? 0.7 : 1 }, style]}>
      <Text style={{ fontFamily: filled ? F.bodyBold : F.body, fontSize: chip ? 14 : 16, color: fg }}>{label}</Text>
    </Pressable>
  );
}

export function Input(p: TextInputProps) {
  const c = useColors();
  return <TextInput placeholderTextColor={c.mute} {...p}
    style={[s.input, { backgroundColor: c.bg, borderColor: c.line, color: c.ink }, p.style]} />;
}

export function Bar({ pct }: { pct: number }) {
  const c = useColors();
  return <View style={[s.bar, { backgroundColor: c.line }]}><View style={{ width: `${Math.max(0, Math.min(100, pct))}%`, height: '100%', backgroundColor: c.acc }} /></View>;
}

export const Row = ({ children, between, style }: { children: React.ReactNode; between?: boolean; style?: ViewStyle }) =>
  <View style={[{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }, between && { justifyContent: 'space-between' }, style]}>{children}</View>;

const s = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 16, padding: 16, marginVertical: 6 },
  btn: { minHeight: 44, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  chip: { minHeight: 38, borderRadius: 20 },
  input: { fontSize: 16, borderWidth: 1, borderRadius: 10, padding: 10, fontFamily: F.body },
  bar: { height: 10, borderRadius: 6, overflow: 'hidden' },
});
