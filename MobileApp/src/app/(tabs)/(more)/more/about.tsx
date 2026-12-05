import { DEMO } from '../../../../lib/demo';
import React from 'react';
import { Text } from 'react-native';
import Constants from 'expo-constants';
import { Crumbs, H1, Screen } from '../../../../components/ui';
import { useTheme } from '../../../../lib/theme';

export default function About() {
  const t = useTheme();
  const body = { color: t.text, fontSize: 16, lineHeight: 25, marginTop: 10 } as const;
  return (
    <Screen>
      <Crumbs items={[['More', '/more'], ['About', null]]} />
      <H1>ICSE Refresher</H1>
      <Text style={{ color: t.muted, fontSize: 14 }}>{'Version ' + (Constants.expoConfig?.version || '1.0.0')}</Text>
      <Text style={body}>
        A study helper for ICSE Class 10 students: Mathematics, Physics, Chemistry, Biology, History & Civics, Geography, English 1 (Language), English 2 (Literature) and Malayalam. For every lesson it has a summary and a
        practice set of questions, with three full model papers per subject in the ICSE paper layout, and everything works offline.
      </Text>
      <Text style={body}>
        Lesson questions that appeared in earlier exams are tagged with the year. Games (Crossword, Word Hangman and Odd Man Out)
        are built from the questions and answers of each lesson, and your progress and bookmarks stay on this phone.
      </Text>
      {DEMO ? <Text style={body}>This is the demo: the first two lessons of every subject are active and the rest are locked.</Text> : null}
      <Text style={body}>This is an unofficial study aid.</Text>
    </Screen>
  );
}
