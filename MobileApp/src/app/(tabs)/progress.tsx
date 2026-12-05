import React, { useState } from 'react';
import { activeLessons } from '../../lib/demo';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Btn, go, H1, Muted, Screen } from '../../components/ui';
import { subjects } from '../../lib/data';
import { isDue, streakOf, useAppState } from '../../lib/store';
import { useTheme } from '../../lib/theme';
import { levelOf } from '../../lib/util';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

function Stat({ icon, value, label }: { icon: IconName; value: string; label: string }) {
  const t = useTheme();
  return (
    <View style={{ flexBasis: '47%', flexGrow: 1, padding: 14, borderRadius: 14, backgroundColor: t.card, borderWidth: 1, borderColor: t.border }}>
      <Ionicons name={icon} size={24} color={t.accent} />
      <Text style={{ color: t.text, fontSize: 26, fontWeight: '800', marginTop: 4 }}>{value}</Text>
      <Text style={{ color: t.muted, fontSize: 14 }}>{label}</Text>
    </View>
  );
}

function Bar({ value, total }: { value: number; total: number }) {
  const t = useTheme();
  return (
    <View style={{ height: 10, borderRadius: 5, backgroundColor: t.accentSoft, overflow: 'hidden', marginTop: 6 }}>
      <View style={{ width: total ? (Math.min(value, total) / total) * 100 + '%' : '0%', height: 10, backgroundColor: t.good }} />
    </View>
  );
}

export default function Progress() {
  const t = useTheme();
  const st = useAppState();
  const streak = streakOf(st.days);
  const accuracy = st.answered ? Math.round((st.correct / st.answered) * 100) : 0;
  const papersDone = Object.keys(st.papers).length;
  const gamesPlayed = Object.keys(st.games).reduce((n, k) => n + st.games[k].plays, 0);

  const [now] = useState(() => Date.now());
  const cardsDue = Object.keys(st.cards).filter((k) => st.chosen.indexOf(k.split('/')[0]) >= 0 && isDue(st.cards[k], now)).length;

  const rows = subjects
    .filter((s) => st.chosen.indexOf(s.id) >= 0)
    .map((s) => {
      const lessons = activeLessons(s);
      const done = lessons.filter((l) => st.done[s.id + '/' + l.no]).length;
      const scores = lessons.map((l) => st.papers[s.id + '/' + l.no]).filter(Boolean).map((p) => p.best);
      const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
      return { s, total: lessons.length, done, avg };
    });
  const allTotal = rows.reduce((n, r) => n + r.total, 0);
  const allDone = rows.reduce((n, r) => n + r.done, 0);
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

  const gameRows: { key: string; name: string; icon: IconName }[] = [
    { key: 'crossword', name: 'Crossword', icon: 'grid-outline' },
    { key: 'hangman', name: 'Word Hangman', icon: 'heart-outline' },
    { key: 'odd', name: 'Odd Man Out', icon: 'help-circle-outline' },
    { key: 'flash', name: 'Flashcards', icon: 'albums-outline' },
    { key: 'match', name: 'Match the Pairs', icon: 'git-compare-outline' },
    { key: 'timeline', name: 'Timeline Sort', icon: 'time-outline' },
    { key: 'formula', name: 'Formula Builder', icon: 'calculator-outline' }
  ];

  return (
    <Screen>
      <H1>Your progress</H1>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 }}>
        <Stat icon="flame" value={String(streak)} label={streak === 1 ? 'day in a row' : 'days in a row'} />
        <Stat icon="checkmark-done" value={st.answered ? accuracy + '%' : '–'} label="right first time" />
        <Stat icon="document-text-outline" value={String(papersDone)} label={papersDone === 1 ? 'paper finished' : 'papers finished'} />
        <Stat icon="albums-outline" value={String(cardsDue)} label={cardsDue === 1 ? 'flashcard to review' : 'flashcards to review'} />
        <Stat icon="game-controller-outline" value={String(gamesPlayed)} label={gamesPlayed === 1 ? 'game played' : 'games played'} />
      </View>

      <Text style={{ color: t.text, fontSize: 18, fontWeight: '700', marginTop: 24 }}>Subjects</Text>
      {rows.length === 0 ? (
        <>
          <Muted>Choose your course and subjects in More → Settings, then tick lessons as Completed to track them here.</Muted>
          <Btn title="Open Settings" onPress={() => go('/more/settings')} />
        </>
      ) : (
        <View style={{ marginTop: 10, padding: 14, borderRadius: 14, backgroundColor: t.card, borderWidth: 1, borderColor: t.border }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: t.text, fontSize: 16, fontWeight: '700' }}>Overall</Text>
            <Text style={{ color: t.text, fontSize: 16, fontWeight: '700' }}>{pct(allDone, allTotal) + '%'}</Text>
          </View>
          <Bar value={allDone} total={allTotal} />
          <Text style={{ color: t.muted, fontSize: 13, marginTop: 4 }}>{allDone + ' of ' + allTotal + ' lessons completed'}</Text>
        </View>
      )}
      {rows.length > 0 ? (
        rows.map((r) => (
          <View key={r.s.id} style={{ marginTop: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: t.text, fontSize: 16, fontWeight: '600', flexShrink: 1 }}>
                {(r.s.label || r.s.name) + ' · ' + levelOf(r.s).name}
              </Text>
              <Text style={{ color: t.muted, fontSize: 14, marginLeft: 8 }}>{pct(r.done, r.total) + '% · ' + r.done + ' / ' + r.total}</Text>
            </View>
            <Bar value={r.done} total={r.total} />
            <Text style={{ color: t.muted, fontSize: 13, marginTop: 4 }}>
              {r.avg === null ? 'No practice papers finished yet' : 'Average best practice score ' + r.avg + '%'}
            </Text>
          </View>
        ))
      ) : null}

      <Text style={{ color: t.text, fontSize: 18, fontWeight: '700', marginTop: 24 }}>Games</Text>
      {gameRows.map((g) => {
        const s = st.games[g.key];
        return (
          <View key={g.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.border }}>
            <Ionicons name={g.icon} size={22} color={t.accent} />
            <Text style={{ color: t.text, fontSize: 16, flex: 1 }}>{g.name}</Text>
            <Text style={{ color: t.muted, fontSize: 14 }}>{s ? s.wins + ' won of ' + s.plays : 'not played yet'}</Text>
          </View>
        );
      })}
    </Screen>
  );
}
