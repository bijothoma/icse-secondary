import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Router } from '../../../screens/Router';

export default function Page() {
  const { path } = useLocalSearchParams<{ path: string[] }>();
  return <Router parts={Array.isArray(path) ? path : path ? [path] : []} />;
}
