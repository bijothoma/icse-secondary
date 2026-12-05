import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FONT, Theme, useTheme } from '../lib/theme';
import { useScore } from '../lib/score';
import { DEMO } from '../lib/demo';

export function go(path: string) {
  router.push((path || '/') as any);
}

/** Top bar with the app name and, inside a paper, the running score. */
export function Screen({ children, showScore = false }: { children: React.ReactNode; showScore?: boolean }) {
  const t = useTheme();
  const { score } = useScore();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bar }} edges={['top', 'left', 'right']}>
      <View style={[styles.topbar, { backgroundColor: t.bar, borderBottomColor: t.bar }]}>
        <Pressable onPress={() => go('/')}>
          <Text style={{ color: t.onBar, fontWeight: '800', fontSize: 18, letterSpacing: 0.3 }}>ICSE Refresher</Text>
        </Pressable>
        {DEMO ? <Text style={{ color: '#fff', backgroundColor: t.pop, fontWeight: '800', fontSize: 12, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10, overflow: 'hidden' }}>DEMO</Text> : null}
        {showScore && score.total > 0 ? (
          <Text style={{ color: '#b9f6d0', fontWeight: '700' }}>Score: {score.right} / {score.total}</Text>
        ) : null}
      </View>
      <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={styles.main} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

/** Breadcrumb trail: items with a path are links, the last one is the current page. */
export function Crumbs({ items }: { items: [string, string | null][] }) {
  const t = useTheme();
  // Back goes to the nearest page above this one in the trail.
  const parents = items.slice(0, -1).filter((it) => it[1] != null);
  const parent = parents.length ? (parents[parents.length - 1][1] as string) : null;
  return (
    <View style={{ marginBottom: 8 }}>
      {parent ? (
        <Pressable
          onPress={() => go(parent)}
          accessibilityLabel="Back"
          hitSlop={8}
          style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingVertical: 6, paddingRight: 14, marginBottom: 4 }}
        >
          <Ionicons name="arrow-back" size={22} color={t.accent} />
          <Text style={{ color: t.accent, fontSize: 16, fontWeight: '700', marginLeft: 6 }}>Back</Text>
        </Pressable>
      ) : null}
    <Text style={{ fontSize: 16, lineHeight: 26, color: t.muted }}>
      {items.map((it, i) => (
        <Text key={i}>
          {i ? ' › ' : ''}
          {it[1] != null ? (
            <Text style={{ color: t.accent }} onPress={() => go(it[1] as string)}>{it[0]}</Text>
          ) : (
            <Text style={{ color: t.text, fontWeight: '600' }}>{it[0]}</Text>
          )}
        </Text>
      ))}
    </Text>
    </View>
  );
}

export function H1({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <Text style={{ color: t.text, fontSize: 28, fontWeight: '800', lineHeight: 38, marginVertical: 8 }}>{children}</Text>;
}

export function Muted({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <Text style={{ color: t.muted, fontSize: 16, lineHeight: 24 }}>{children}</Text>;
}

export function Tile({ title, sub, path, subFirst = false, locked = false }: { title: string; sub?: string; path: string; subFirst?: boolean; locked?: boolean }) {
  const t = useTheme();
  const subEl = sub ? <Text style={{ color: t.muted, fontSize: 15 }}>{sub}</Text> : null;
  const titleEl = <Text style={{ color: t.text, fontSize: 20, fontWeight: '700', lineHeight: 28 }}>{title}</Text>;
  return (
    <Pressable
      onPress={() => (locked ? Alert.alert('Available in the full version', 'This demo includes the first two lessons of each subject.') : go(path))}
      style={({ pressed }) => [styles.tile, { backgroundColor: t.card, borderColor: pressed ? t.accent : t.border, borderLeftColor: locked ? t.muted : t.pop, opacity: locked ? 0.55 : pressed ? 0.85 : 1, flexDirection: 'row', alignItems: 'center' }]}
    >
      <View style={{ flex: 1 }}>
        {subFirst ? subEl : titleEl}
        {subFirst ? titleEl : subEl}
      </View>
      {locked ? <Ionicons name="lock-closed" size={22} color={t.muted} /> : null}
    </Pressable>
  );
}

export function Btn({ title, onPress, primary = false }: { title: string; onPress: () => void; primary?: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        { borderColor: t.accent, backgroundColor: primary ? t.accent : t.card, opacity: pressed ? 0.7 : 1 }
      ]}
    >
      <Text style={{ color: primary ? '#fff' : t.accent, fontSize: 16, fontWeight: '700' }}>{title}</Text>
    </Pressable>
  );
}

export function paras(text: string, t: Theme, style?: object) {
  return text.split('\n').map((p, i) => (
    <Text key={i} style={[{ color: t.text, fontSize: FONT - 1, lineHeight: 28, marginBottom: 4 }, style]}>{p}</Text>
  ));
}

const styles = StyleSheet.create({
  topbar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1
  },
  main: { padding: 16, paddingBottom: 80, maxWidth: 820, width: '100%', alignSelf: 'center' },
  tile: { padding: 18, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderLeftWidth: 6, elevation: 2, shadowColor: '#0b4d3a', shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
  btn: { alignSelf: 'flex-start', paddingVertical: 10, paddingHorizontal: 18, borderRadius: 24, borderWidth: 1, marginRight: 8, marginTop: 8 }
});
