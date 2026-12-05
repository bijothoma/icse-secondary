import React from 'react';
import type { ColorValue } from 'react-native';
import { Redirect, Tabs } from 'expo-router';
import { useAppState } from '../../lib/store';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../lib/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

// Same icons as the Vocabulary app: filled when the tab is active, outline otherwise.
function tab(title: string, active: IconName, inactive: IconName) {
  return {
    title,
    tabBarIcon: ({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) => (
      <Ionicons name={focused ? active : inactive} size={size} color={color as string} />
    )
  };
}

export default function TabsLayout() {
  const t = useTheme();
  const { onboarded } = useAppState();
  const inset = useSafeAreaInsets().bottom;
  if (!onboarded) return <Redirect href={'/welcome' as any} />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.accent,
        tabBarInactiveTintColor: t.muted,
        tabBarStyle: { backgroundColor: t.card, borderTopColor: t.border, height: 62 + inset, paddingBottom: 6 + inset, paddingTop: 4 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' }
      }}
    >
      <Tabs.Screen name="(home)" options={tab('Home', 'home', 'home-outline')} />
      <Tabs.Screen name="progress" options={tab('Progress', 'stats-chart', 'stats-chart-outline')} />
      <Tabs.Screen name="(games)" options={tab('Games', 'game-controller', 'game-controller-outline')} />
      <Tabs.Screen name="(review)" options={tab('Review', 'albums', 'albums-outline')} />
      <Tabs.Screen name="(more)" options={tab('More', 'menu', 'menu-outline')} />
    </Tabs>
  );
}
