import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { go, H1, Screen } from '../../../../components/ui';
import { useTheme } from '../../../../lib/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

function Row({ icon, label, hint, onPress }: { icon: IconName; label: string; hint: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, marginTop: 10, borderRadius: 12,
        backgroundColor: t.card, borderWidth: 1, borderColor: pressed ? t.accent : t.border
      })}
    >
      <Ionicons name={icon} size={24} color={t.accent} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: t.text, fontSize: 16, fontWeight: '600' }}>{label}</Text>
        <Text style={{ color: t.muted, fontSize: 13, marginTop: 2 }}>{hint}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={t.muted} />
    </Pressable>
  );
}

export default function More() {
  return (
    <Screen>
      <H1>More</H1>
      <Row icon="settings-outline" label="Settings" hint="Choose your course and subjects" onPress={() => go('/more/settings')} />
      <Row icon="bookmark-outline" label="Bookmarks" hint="Questions you saved" onPress={() => go('/more/bookmarks')} />
      <Row icon="information-circle-outline" label="About" hint="What this app is" onPress={() => go('/more/about')} />
    </Screen>
  );
}
