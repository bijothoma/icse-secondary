import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Btn, Crumbs, H1, Muted, Screen } from '../components/ui';
import { Keyboard, keyUnits } from '../components/Keyboard';
import { LessonMeta, Subject } from '../lib/data';
import { Pair } from '../lib/pool';
import { recordGame } from '../lib/store';
import { useTheme } from '../lib/theme';
import { shuffle } from '../lib/util';
import { BackToGames, gameCrumbs, lessonPool, ResultBox } from './common';

const MAX_MISSES = 6;

export function HangmanGame({ subject, lesson }: { subject: Subject; lesson: LessonMeta }) {
  const pool = useMemo(() => lessonPool(subject, lesson, true), [subject, lesson]);
  const [order, setOrder] = useState(() => shuffle(pool.pairs));
  const [index, setIndex] = useState(0);
  const [wins, setWins] = useState(0);

  if (order.length === 0) {
    return (
      <Screen>
        <Crumbs items={gameCrumbs(subject, lesson, 'Word Hangman')} />
        <H1>Word Hangman</H1>
        <Muted>Your completed lessons do not have enough words for this game yet.</Muted>
        <BackToGames subject={subject} lesson={lesson} />
      </Screen>
    );
  }
  const pair = order[index % order.length];
  return (
    <Round
      key={index + pair.word}
      subject={subject}
      lesson={lesson}
      pair={pair}
      others={order.filter((o) => o !== pair).map((o) => o.units)}
      wins={wins}
      played={index}
      onNext={(won) => {
        if (won) setWins(wins + 1);
        if ((index + 1) % order.length === 0) setOrder(shuffle(pool.pairs));
        setIndex(index + 1);
      }}
    />
  );
}

function Round({ subject, lesson, pair, others, wins, played, onNext }: {
  subject: Subject; lesson: LessonMeta; pair: Pair; others: string[][]; wins: number; played: number; onNext: (won: boolean) => void;
}) {
  const t = useTheme();
  const target = pair.units;
  const keys = useMemo(() => keyUnits(target, shuffle(others)), [target, others]);
  const [guessed, setGuessed] = useState<string[]>([]);
  const [hints, setHints] = useState(0);
  const [reported, setReported] = useState(false);

  const isOpen = (u: string) => u === ' ' || guessed.includes(u);
  const misses = guessed.filter((u) => target.indexOf(u) < 0).length + hints;
  const won = target.every(isOpen);
  const lost = !won && misses >= MAX_MISSES;
  const over = won || lost;

  function finish(didWin: boolean) {
    if (reported) return;
    setReported(true);
    recordGame('hangman', didWin);
  }

  function guess(u: string) {
    if (over || guessed.indexOf(u) >= 0) return;
    const next = [...guessed, u];
    setGuessed(next);
    if (target.every((x) => x === ' ' || next.includes(x))) finish(true);
    else if (next.filter((x) => target.indexOf(x) < 0).length + hints >= MAX_MISSES) finish(false);
  }

  function hint() {
    if (over) return;
    const hidden = target.filter((u) => !isOpen(u));
    if (!hidden.length) return;
    const reveal = hidden[Math.floor(Math.random() * hidden.length)];
    const nextHints = hints + 1;
    setHints(nextHints);
    setGuessed([...guessed, reveal]);
    if (target.every((x) => x === ' ' || x === reveal || guessed.includes(x))) finish(true);
    else if (guessed.filter((x) => target.indexOf(x) < 0).length + nextHints >= MAX_MISSES) finish(false);
  }

  return (
    <Screen>
      <Crumbs items={gameCrumbs(subject, lesson, 'Word Hangman')} />
      <Muted>{'Word ' + (played + 1) + ' · won ' + wins}</Muted>
      <Text style={{ color: t.muted, fontSize: 13, fontWeight: '700', marginTop: 8 }}>GUESS THE WORD</Text>
      <Text style={{ color: t.text, fontSize: 20, fontWeight: '600', lineHeight: 30, marginTop: 6 }}>{pair.clue}</Text>

      <View style={{ flexDirection: 'row', gap: 4, marginTop: 14 }} accessibilityLabel={Math.max(0, MAX_MISSES - misses) + ' lives left'}>
        {Array.from({ length: MAX_MISSES }, (_, i) => (
          <Ionicons key={i} name={i < MAX_MISSES - misses ? 'heart' : 'heart-outline'} size={26} color={i < MAX_MISSES - misses ? t.bad : t.border} />
        ))}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 18 }}>
        {target.map((u, i) =>
          u === ' ' ? (
            <View key={i} style={{ width: 16 }} />
          ) : (
            <View key={i} style={{ minWidth: 30, height: 42, paddingHorizontal: 2, borderBottomWidth: 3, borderBottomColor: t.text, alignItems: 'center', justifyContent: 'flex-end' }}>
              <Text style={{ fontSize: 24, fontWeight: '700', color: lost && !guessed.includes(u) ? t.bad : t.text }}>
                {guessed.includes(u) || lost ? u : ''}
              </Text>
            </View>
          )
        )}
      </View>

      {!over ? (
        <Pressable onPress={hint}>
          <Text style={{ color: t.accent, fontWeight: '600', marginTop: 14, fontSize: 16 }}>Need a hint? (costs a life)</Text>
        </Pressable>
      ) : null}

      {over ? (
        <ResultBox title={won ? 'Well done! 🎉' : 'It was ' + pair.word}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
            <Btn primary title="Next word" onPress={() => onNext(won)} />
            <BackToGames subject={subject} lesson={lesson} />
          </View>
        </ResultBox>
      ) : (
        <View style={{ marginTop: 24 }}>
          <Keyboard
            units={keys}
            onKey={guess}
            stateOf={(u) => (guessed.includes(u) ? (target.indexOf(u) >= 0 ? 'hit' : 'miss') : undefined)}
          />
        </View>
      )}
    </Screen>
  );
}
