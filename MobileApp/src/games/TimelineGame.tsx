import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Btn, Crumbs, Screen } from '../components/ui';
import { LessonMeta, Subject } from '../lib/data';
import { TimelineEvent } from '../lib/material';
import { recordGame } from '../lib/store';
import { useTheme } from '../lib/theme';
import { shuffle } from '../lib/util';
import { BackToGames, GameHeader, gameCrumbs, lessonMaterial, NotEnough, ResultBox } from './common';

const SIZE = 5;
const ROUNDS = 3;

/** Rounds of up to five dated events, taken in random groups. */
function build(events: TimelineEvent[]): TimelineEvent[][] {
  const s = shuffle(events);
  const out: TimelineEvent[][] = [];
  const size = s.length >= SIZE ? SIZE : s.length;
  for (let i = 0; i + 4 <= s.length && out.length < ROUNDS; i += size) out.push(s.slice(i, i + size));
  return out;
}

export function TimelineGame({ subject, lesson }: { subject: Subject; lesson: LessonMeta }) {
  const events = useMemo(() => lessonMaterial(subject, lesson).events, [subject, lesson]);
  const [run, setRun] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const rounds = useMemo(() => build(events), [events, run]);
  if (rounds.length === 0) {
    return <NotEnough subject={subject} lesson={lesson} game="Timeline Sort" text="Your completed lessons do not mention enough dated events for a timeline." />;
  }
  return <Run key={run} subject={subject} lesson={lesson} rounds={rounds} onAgain={() => setRun(run + 1)} />;
}

function Run({ subject, lesson, rounds, onAgain }: { subject: Subject; lesson: LessonMeta; rounds: TimelineEvent[][]; onAgain: () => void }) {
  const t = useTheme();
  const [round, setRound] = useState(0);
  // The current arrangement, shuffled so that it never starts out right.
  const start = (r: number) => {
    let a = shuffle(rounds[r]);
    for (let k = 0; k < 5 && a.every((e, i) => e === rounds[r].slice().sort((x, y) => x.year - y.year)[i]); k++) a = shuffle(rounds[r]);
    return a;
  };
  const [items, setItems] = useState<TimelineEvent[]>(() => start(0));
  const [checked, setChecked] = useState(false);
  const [perfect, setPerfect] = useState(0);
  const [right, setRight] = useState(0);
  const [total, setTotal] = useState(0);
  const done = round >= rounds.length;

  function move(i: number, d: number) {
    const j = i + d;
    if (checked || j < 0 || j >= items.length) return;
    const a = items.slice();
    const tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
    setItems(a);
  }

  const sorted = done ? [] : items.slice().sort((a, b) => a.year - b.year);
  const ok = (i: number) => items[i].year === sorted[i].year;

  function check() {
    const n = items.filter((_, i) => ok(i)).length;
    setChecked(true);
    setRight(right + n);
    setTotal(total + items.length);
    if (n === items.length) setPerfect(perfect + 1);
  }

  function next() {
    const r = round + 1;
    setRound(r);
    setChecked(false);
    if (r < rounds.length) setItems(start(r));
  }

  const finished = done;
  useEffect(() => {
    if (finished) recordGame('timeline', perfect * 2 >= rounds.length);
  }, [finished, perfect, rounds.length]);

  const crumbs = <Crumbs items={gameCrumbs(subject, lesson, 'Timeline Sort')} />;
  if (done) {
    return (
      <Screen>
        {crumbs}
        <ResultBox title="Timeline complete" lines={[perfect + ' of ' + rounds.length + ' rounds perfect', right + ' of ' + total + ' events in the right place']}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
            <Btn primary title="Play again" onPress={onAgain} />
            <BackToGames subject={subject} lesson={lesson} />
          </View>
        </ResultBox>
      </Screen>
    );
  }

  const allRight = checked && items.every((_, i) => ok(i));
  return (
    <Screen>
      {crumbs}
      <GameHeader label={'TIMELINE SORT · round ' + (round + 1) + ' / ' + rounds.length} />
      <Text style={{ color: t.text, fontSize: 17, fontWeight: '600', lineHeight: 25, marginVertical: 10 }}>
        Put these events in order, earliest at the top. Use the arrows to move them.
      </Text>
      {items.map((e, i) => (
        <View
          key={e.year}
          style={{
            flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, marginBottom: 8, borderRadius: 12, borderWidth: 1,
            backgroundColor: checked ? (ok(i) ? t.goodSoft : t.badSoft) : t.card,
            borderColor: checked ? (ok(i) ? t.good : t.bad) : t.border
          }}
        >
          <Text style={{ color: t.muted, fontSize: 16, fontWeight: '700', width: 20 }}>{i + 1}</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ color: t.text, fontSize: 15, lineHeight: 22 }}>{e.masked}</Text>
            {checked ? <Text style={{ color: ok(i) ? t.good : t.bad, fontSize: 15, fontWeight: '700', marginTop: 2 }}>{e.year}</Text> : null}
          </View>
          {!checked ? (
            <View>
              <Pressable onPress={() => move(i, -1)} hitSlop={8} style={{ padding: 4, opacity: i === 0 ? 0.25 : 1 }}>
                <Ionicons name="chevron-up" size={24} color={t.accent} />
              </Pressable>
              <Pressable onPress={() => move(i, 1)} hitSlop={8} style={{ padding: 4, opacity: i === items.length - 1 ? 0.25 : 1 }}>
                <Ionicons name="chevron-down" size={24} color={t.accent} />
              </Pressable>
            </View>
          ) : null}
        </View>
      ))}
      {checked ? (
        <View>
          <Text style={{ color: allRight ? t.good : t.bad, fontSize: 16, fontWeight: '700' }}>
            {allRight ? '✓ Perfect order!' : '✗ Not quite. The right order is: ' + sorted.map((e) => e.year).join(', ')}
          </Text>
          <Btn primary title={round + 1 >= rounds.length ? 'Finish' : 'Next'} onPress={next} />
        </View>
      ) : (
        <Btn primary title="Check order" onPress={check} />
      )}
    </Screen>
  );
}
