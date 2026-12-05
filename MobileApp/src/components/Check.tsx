import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../lib/theme';

/** A tick-box row: a square that fills with a tick when on. */
export function Check({ label, sub, on, onPress }: { label: string; sub?: string; on: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      style={{
        flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, marginTop: 10, borderRadius: 12,
        backgroundColor: on ? t.goodSoft : t.card, borderWidth: 1, borderColor: on ? t.good : t.border
      }}
    >
      <View style={{ width: 26, height: 26, borderRadius: 6, borderWidth: 2, borderColor: on ? t.good : t.muted, backgroundColor: on ? t.good : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
        {on ? <Ionicons name="checkmark" size={20} color="#fff" /> : null}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: t.text, fontSize: 16, fontWeight: '600' }}>{label}</Text>
        {sub ? <Text style={{ color: t.muted, fontSize: 13, marginTop: 2 }}>{sub}</Text> : null}
      </View>
    </Pressable>
  );
}
