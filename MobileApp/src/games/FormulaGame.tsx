import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Btn, Crumbs, Screen } from '../components/ui';
import { LessonMeta, Subject } from '../lib/data';
import { FormulaItem } from '../lib/material';
import { recordGame } from '../lib/store';
import { useTheme } from '../lib/theme';
import { shuffle } from '../lib/util';
import { BackToGames, GameHeader, gameCrumbs, lessonMaterial, NotEnough, ResultBox } from './common';

const ROUNDS = 8;
const TRIES = 3;

export function FormulaGame({ subject, lesson }: { subject: Subject; lesson: LessonMeta }) {
  const formulas = useMemo(() => lessonMaterial(subject, lesson).formulas, [subject, lesson]);
  const [run, setRun] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const rounds = useMemo(() => shuffle(formulas).slice(0, ROUNDS), [formulas, run]);
  if (rounds.length < 3) {
    return <NotEnough subject={subject} lesson={lesson} game="Formula Builder" text="Your completed lessons do not have enough formulas for this game." />;
  }
  return <Run key={run} subject={subject} lesson={lesson} rounds={rounds} onAgain={() => setRun(run + 1)} />;
}

function Run({ subject, lesson, rounds, onAgain }: { subject: Subject; lesson: LessonMeta; rounds: FormulaItem[]; onAgain: () => void }) {
  const t = useTheme();
  const [index, setIndex] = useState(0);
  const [placed, setPlaced] = useState<number[]>([]); // tile indices, in the order chosen
  const [tries, setTries] = useState(0);
  const [state, setState] = useState<'play' | 'right' | 'wrong' | 'shown'>('play');
  const [score, setScore] = useState(0);
  const done = index >= rounds.length;
  const item = done ? null : rounds[index];
  // Shuffled once per formula; the order must differ from the right one when it can.
  const order = useMemo(() => {
    if (!item) return [] as number[];
    let o = shuffle(item.tiles.map((_, i) => i));
    for (let k = 0; k < 5 && o.every((v, i) => item.tiles[v] === item.tiles[i]); k++) o = shuffle(item.tiles.map((_, i) => i));
    return o;
  }, [item]);

  const over = done || !item;
  useEffect(() => {
    if (over) recordGame('formula', score * 2 >= rounds.length);
  }, [over, score, rounds.length]);

  const crumbs = <Crumbs items={gameCrumbs(subject, lesson, 'Formula Builder')} />;
  if (done || !item) {
    return (
      <Screen>
        {crumbs}
        <ResultBox title="Round complete" lines={[score + ' / ' + rounds.length + ' formulas built first time']}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
            <Btn primary title="Play again" onPress={onAgain} />
            <BackToGames subject={subject} lesson={lesson} />
          </View>
        </ResultBox>
      </Screen>
    );
  }

  const built = placed.map((i) => item.tiles[i]).join('');
  const target = item.tiles.join('');

  function tap(i: number) {
    if (state !== 'play' && state !== 'wrong') return;
    setState('play');
    setPlaced([...placed, i]);
  }

  function untap(pos: number) {
    if (state === 'right' || state === 'shown') return;
    setState('play');
    setPlaced(placed.filter((_, k) => k !== pos));
  }

  function check() {
    if (built === target) {
      setState('right');
      if (tries === 0) setScore(score + 1);
      return;
    }
    const n = tries + 1;
    setTries(n);
    setState(n >= TRIES ? 'shown' : 'wrong');
    if (n >= TRIES) setPlaced(item!.tiles.map((_, i) => i));
  }

  function next() {
    setIndex(index + 1);
    setPlaced([]);
    setTries(0);
    setState('play');
  }

  const tile = (text: string, key: string, onPress: () => void, tone: 'idle' | 'ok' | 'bad' = 'idle') => (
    <Pressable
      key={key}
      onPress={onPress}
      style={{
        minWidth: 44, height: 48, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center',
        backgroundColor: tone === 'ok' ? t.goodSoft : tone === 'bad' ? t.badSoft : t.card,
        borderColor: tone === 'ok' ? t.good : tone === 'bad' ? t.bad : t.border
      }}
    >
      <Text style={{ color: t.text, fontSize: 20, fontWeight: '600' }}>{text}</Text>
    </Pressable>
  );

  const finished = state === 'right' || state === 'shown';
  const tone = state === 'right' ? 'ok' : state === 'wrong' || state === 'shown' ? 'bad' : 'idle';
  return (
    <Screen>
      {crumbs}
      <GameHeader label={'FORMULA BUILDER · ' + (index + 1) + ' / ' + rounds.length} right={score + ' right'} />
      <Text style={{ color: t.text, fontSize: 17, lineHeight: 26, fontWeight: '600', marginTop: 10 }}>
        Build the formula that fits the blank:
      </Text>
      <Text style={{ color: t.text, fontSize: 16, lineHeight: 25, marginTop: 6 }}>{item.hint}</Text>

      <View style={{ minHeight: 64, marginTop: 14, padding: 10, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed', borderColor: tone === 'idle' ? t.accent : tone === 'ok' ? t.good : t.bad, flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
        {placed.length === 0 ? <Text style={{ color: t.muted, fontSize: 15 }}>Tap the pieces below in order</Text> : null}
        {placed.map((i, pos) => tile(item.tiles[i], 'p' + pos, () => untap(pos), finished ? tone : 'idle'))}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
        {order.map((i) => (placed.indexOf(i) >= 0 ? <View key={'t' + i} style={{ minWidth: 44, height: 48, paddingHorizontal: 12, opacity: 0.15, borderRadius: 10, borderWidth: 1, borderColor: t.border }} /> : tile(item.tiles[i], 't' + i, () => tap(i))))}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 }}>
        {!finished ? (
          <>
            <Btn primary title="Check" onPress={check} />
            <Btn title="Clear" onPress={() => { setPlaced([]); setState('play'); }} />
          </>
        ) : null}
      </View>

      {state === 'wrong' ? <Text style={{ color: t.bad, fontSize: 16, fontWeight: '700', marginTop: 8 }}>{'✗ Not quite. ' + (TRIES - tries) + ' tr' + (TRIES - tries === 1 ? 'y' : 'ies') + ' left.'}</Text> : null}
      {state === 'right' ? <Text style={{ color: t.good, fontSize: 16, fontWeight: '700', marginTop: 8 }}>{tries === 0 ? '✓ Correct!' : '✓ Correct, on try ' + (tries + 1) + '.'}</Text> : null}
      {state === 'shown' ? <Text style={{ color: t.bad, fontSize: 16, fontWeight: '700', marginTop: 8 }}>{'The formula is ' + item.formula}</Text> : null}
      {finished ? <Btn primary title={index + 1 >= rounds.length ? 'Finish' : 'Next'} onPress={next} /> : null}
    </Screen>
  );
}
