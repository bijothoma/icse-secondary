import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ScoreProvider } from '../lib/score';
import { loadStore, useAppState } from '../lib/store';

export default function RootLayout() {
  const { loaded } = useAppState();
  useEffect(() => { loadStore(); }, []);
  // Wait for the saved progress and bookmarks so screens never flash empty.
  if (!loaded) return null;
  return (
    <SafeAreaProvider>
      <ScoreProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false }} />
      </ScoreProvider>
    </SafeAreaProvider>
  );
}
