import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Btn, Crumbs, Screen } from '../components/ui';
import { LessonMeta, Subject } from '../lib/data';
import { MatchPair } from '../lib/material';
import { recordGame } from '../lib/store';
import { useTheme } from '../lib/theme';
import { shuffle } from '../lib/util';
import { BackToGames, GameHeader, gameCrumbs, lessonMaterial, NotEnough, ResultBox } from './common';

const PER_ROUND = 5;
const ROUNDS = 4;

/** Rounds of five term ↔ answer pairs. */
function build(pairs: MatchPair[]): MatchPair[][] {
  const s = shuffle(pairs);
  const out: MatchPair[][] = [];
  for (let i = 0; i + PER_ROUND <= s.length && out.length < ROUNDS; i += PER_ROUND) out.push(s.slice(i, i + PER_ROUND));
  return out;
}

export function MatchGame({ subject, lesson }: { subject: Subject; lesson: LessonMeta }) {
  const pairs = useMemo(() => lessonMaterial(subject, lesson).pairs, [subject, lesson]);
  const [run, setRun] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const rounds = useMemo(() => build(pairs), [pairs, run]);
  if (rounds.length === 0) {
    return <NotEnough subject={subject} lesson={lesson} game="Match the Pairs" text="Your completed lessons do not have enough short question and answer pairs for this game yet." />;
  }
  return <Run key={run} subject={subject} lesson={lesson} rounds={rounds} onAgain={() => setRun(run + 1)} />;
}

function Run({ subject, lesson, rounds, onAgain }: { subject: Subject; lesson: LessonMeta; rounds: MatchPair[][]; onAgain: () => void }) {
  const t = useTheme();
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null); // selected left item
  const [matched, setMatched] = useState<number[]>([]);
  const [wrong, setWrong] = useState<{ l: number; r: number } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const done = round >= rounds.length;
  const pairs = done ? [] : rounds[round];
  const order = useMemo(() => shuffle((rounds[round] || []).map((_, i) => i)), [rounds, round]);

  function pickLeft(i: number) {
    if (matched.indexOf(i) >= 0) return;
    setWrong(null);
    setPicked(i);
  }

  function pickRight(j: number) {
    if (picked === null || matched.indexOf(j) >= 0) return;
    if (picked === j) {
      const next = [...matched, j];
      setMatched(next);
      setPicked(null);
      setWrong(null);
      if (next.length === pairs.length) {
        // Let the last match show before the next round starts.
        setTimeout(() => {
          setRound((r) => r + 1);
          setMatched([]);
        }, 600);
      }
    } else {
      setMistakes(mistakes + 1);
      setWrong({ l: picked, r: j });
      setPicked(null);
    }
  }

  const finished = done;
  useEffect(() => {
    if (finished) recordGame('match', mistakes <= rounds.length * PER_ROUND);
  }, [finished, mistakes, rounds.length]);

  const crumbs = <Crumbs items={gameCrumbs(subject, lesson, 'Match the Pairs')} />;
  if (done) {
    return (
      <Screen>
        {crumbs}
        <ResultBox title="All matched!" lines={[mistakes === 0 ? 'No mistakes' : mistakes + (mistakes === 1 ? ' wrong pick' : ' wrong picks')]}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
            <Btn primary title="Play again" onPress={onAgain} />
            <BackToGames subject={subject} lesson={lesson} />
          </View>
        </ResultBox>
      </Screen>
    );
  }

  const cell = (text: string, state: 'idle' | 'sel' | 'ok' | 'bad', onPress: () => void, key: string) => (
    <Pressable
      key={key}
      disabled={state === 'ok'}
      onPress={onPress}
      style={{
        padding: 10, borderRadius: 10, borderWidth: 1, marginBottom: 8, minHeight: 56, justifyContent: 'center',
        backgroundColor: state === 'ok' ? t.goodSoft : state === 'bad' ? t.badSoft : state === 'sel' ? t.accentSoft : t.card,
        borderColor: state === 'ok' ? t.good : state === 'bad' ? t.bad : state === 'sel' ? t.accent : t.border,
        opacity: state === 'ok' ? 0.6 : 1
      }}
    >
      <Text style={{ color: t.text, fontSize: 14, lineHeight: 20 }}>{text}</Text>
    </Pressable>
  );

  return (
    <Screen>
      {crumbs}
      <GameHeader label={'MATCH THE PAIRS · round ' + (round + 1) + ' / ' + rounds.length} right={mistakes ? mistakes + ' wrong' : ''} />
      <Text style={{ color: t.text, fontSize: 16, marginVertical: 10 }}>Tap an item on the left, then its match on the right.</Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          {pairs.map((p, i) => cell(p.left, matched.indexOf(i) >= 0 ? 'ok' : wrong && wrong.l === i ? 'bad' : picked === i ? 'sel' : 'idle', () => pickLeft(i), 'l' + i))}
        </View>
        <View style={{ flex: 1 }}>
          {order.map((j) => cell(pairs[j].right, matched.indexOf(j) >= 0 ? 'ok' : wrong && wrong.r === j ? 'bad' : 'idle', () => pickRight(j), 'r' + j))}
        </View>
      </View>
    </Screen>
  );
}
