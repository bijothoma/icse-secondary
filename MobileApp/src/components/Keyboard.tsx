import React from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../lib/theme';

const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
const GAP = 6;

export type KeyState = 'hit' | 'miss' | undefined;

/** On-screen keyboard. English words get a QWERTY keyboard; Malayalam/Hindi get a grid of the letters in play. */
export function Keyboard({ units, onKey, onBackspace, stateOf, keyHeight = 46 }: {
  units: string[];
  onKey: (u: string) => void;
  onBackspace?: () => void;
  stateOf?: (u: string) => KeyState;
  keyHeight?: number;
}) {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const avail = width - 32;
  const latin = units.every((u) => /^[A-Z]$/.test(u));

  const key = (u: string, w: number) => {
    const st = stateOf ? stateOf(u) : undefined;
    return (
      <Pressable
        key={u}
        disabled={st !== undefined}
        onPress={() => onKey(u)}
        style={({ pressed }) => ({
          ...(latin ? { width: w } : { minWidth: w, paddingHorizontal: 8 }),
          height: keyHeight, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
          backgroundColor: st === 'hit' ? t.goodSoft : st === 'miss' ? t.badSoft : pressed ? t.accentSoft : t.card,
          borderWidth: 1, borderColor: st === 'hit' ? t.good : st === 'miss' ? t.bad : t.border,
          opacity: st ? 0.55 : 1
        })}
      >
        <Text style={{ color: t.text, fontSize: latin ? 18 : 20, fontWeight: '600' }}>{u}</Text>
      </Pressable>
    );
  };

  const back = (w: number) =>
    onBackspace ? (
      <Pressable key="⌫" onPress={onBackspace} style={{ width: w, height: keyHeight, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: t.accentSoft, borderWidth: 1, borderColor: t.accent }}>
        <Ionicons name="backspace-outline" size={22} color={t.accent} />
      </Pressable>
    ) : null;

  if (latin) {
    const w = Math.min(38, Math.floor((avail - GAP * 9) / 10));
    return (
      <View style={{ alignItems: 'center', gap: GAP + 2 }}>
        {ROWS.map((row, ri) => (
          <View key={row} style={{ flexDirection: 'row', gap: GAP, justifyContent: 'center' }}>
            {row.split('').map((u) => key(u, w))}
            {ri === 2 ? back(w * 1.5) : null}
          </View>
        ))}
      </View>
    );
  }

  const w = 46;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP, justifyContent: 'center' }}>
      {units.map((u) => key(u, w))}
      {back(w * 1.5)}
    </View>
  );
}

/** The keys to offer for a set of words: every letter they need plus a few look-alike decoys from other words. */
export function keyUnits(needed: string[], decoySource: string[][], min = 18): string[] {
  const set = new Set(needed.filter((u) => u !== ' '));
  const latin = Array.from(set).every((u) => /^[A-Z]$/.test(u));
  if (latin) return Array.from(set);
  for (const units of decoySource) {
    for (const u of units) {
      if (set.size >= min) break;
      if (u !== ' ') set.add(u);
    }
  }
  return Array.from(set).sort();
}
