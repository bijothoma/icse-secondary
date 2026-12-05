import { useColorScheme } from 'react-native';

const light = {
  bg: '#eefaf4', card: '#ffffff', text: '#10261e', muted: '#5a7a6d', border: '#cfe9de',
  accent: '#0f8f6e', accentSoft: '#ddf5ec', good: '#0f9d58', goodSoft: '#dcf7e8',
  bad: '#e5484d', badSoft: '#ffe6e7', year: '#d9780f', yearSoft: '#fff0d9',
  bar: '#0b7a5c', onBar: '#ffffff', pop: '#ff7a59'
};
const dark: typeof light = {
  bg: '#0f1f1a', card: '#17302a', text: '#e6fff5', muted: '#9cc7b8', border: '#26473d',
  accent: '#4fd1a5', accentSoft: '#1f4a3d', good: '#5fd99b', goodSoft: '#15342a',
  bad: '#ff8f93', badSoft: '#3d1d27', year: '#ffc069', yearSoft: '#3a2c14',
  bar: '#0b3d30', onBar: '#ffffff', pop: '#ff8f70'
};

export type Theme = typeof light;

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

export const FONT = 18;
