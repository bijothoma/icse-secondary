import React, { useMemo, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Btn, Crumbs, H1, Muted, Screen } from '../components/ui';
import { LessonMeta, Subject } from '../lib/data';
import { Fact } from '../lib/pool';
import { recordGame } from '../lib/store';
import { useTheme } from '../lib/theme';
import { shuffle } from '../lib/util';
import { BackToGames, gameCrumbs, lessonPool, ResultBox } from './common';

const ROUNDS = 8;

type Card = { q: string; a: string; right: boolean; correct: string };
type Question = { cards: Card[]; odd: number };

/** Four statements ("question → answer"): three are right and one has a wrong answer. Spot the odd one out. */
function build(facts: Fact[]): Question[] {
  if (facts.length < 4) return [];
  const odds = shuffle(facts);
  const out: Question[] = [];
  // Each round's wrong statement is a different fact; the three right ones are drawn from the rest.
  for (let i = 0; i < odds.length && out.length < ROUNDS; i++) {
    const oddFact = odds[i];
    const rest = shuffle(facts.filter((f) => f !== oddFact)).slice(0, 3);
    const oddAt = Math.floor(Math.random() * 4);
    const cards: Card[] = [];
    let r = 0;
    for (let k = 0; k < 4; k++) {
      if (k === oddAt) cards.push({ q: oddFact.q, a: shuffle(oddFact.wrong)[0], right: false, correct: oddFact.correct });
      else {
        const f = rest[r++];
        cards.push({ q: f.q, a: f.correct, right: true, correct: f.correct });
      }
    }
    out.push({ cards, odd: oddAt });
  }
  return out;
}

export function OddGame({ subject, lesson }: { subject: Subject; lesson: LessonMeta }) {
  const facts = useMemo(() => lessonPool(subject, lesson, false).facts, [subject, lesson]);
  const [run, setRun] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const questions = useMemo(() => build(facts), [facts, run]);
  const t = useTheme();

  if (questions.length === 0) {
    return (
      <Screen>
        <Crumbs items={gameCrumbs(subject, lesson, 'Odd Man Out')} />
        <H1>Odd Man Out</H1>
        <Muted>Your completed lessons do not have enough questions for this game yet.</Muted>
        <BackToGames subject={subject} lesson={lesson} />
      </Screen>
    );
  }
  void t;
  return <Run key={run} subject={subject} lesson={lesson} questions={questions} onAgain={() => setRun(run + 1)} />;
}

function Run({ subject, lesson, questions, onAgain }: { subject: Subject; lesson: LessonMeta; questions: Question[]; onAgain: () => void }) {
  const t = useTheme();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const reported = useRef(false);
  const done = index >= questions.length;

  function choose(i: number) {
    if (picked !== null) return;
    setPicked(i);
    if (i === questions[index].odd) {
      setScore(score + 1);
      setStreak(streak + 1);
      setBest(Math.max(best, streak + 1));
    } else {
      setStreak(0);
    }
  }

  function next() {
    const n = index + 1;
    setPicked(null);
    setIndex(n);
    if (n >= questions.length && !reported.current) {
      reported.current = true;
      recordGame('odd', score * 2 >= questions.length);
    }
  }

  if (done) {
    return (
      <Screen>
        <Crumbs items={gameCrumbs(subject, lesson, 'Odd Man Out')} />
        <ResultBox title="Round complete" lines={[score + ' / ' + questions.length, 'Best streak: ' + best + ' in a row']}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
            <Btn primary title="Play again" onPress={onAgain} />
            <BackToGames subject={subject} lesson={lesson} />
          </View>
        </ResultBox>
      </Screen>
    );
  }

  const q = questions[index];
  const answered = picked !== null;
  const odd = q.cards[q.odd];
  return (
    <Screen>
      <Crumbs items={gameCrumbs(subject, lesson, 'Odd Man Out')} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: t.muted, fontSize: 13, fontWeight: '700' }}>{'ODD MAN OUT · ' + (index + 1) + ' / ' + questions.length}</Text>
        <Text style={{ color: t.year, fontSize: 13, fontWeight: '700' }}>{streak > 1 ? streak + ' in a row' : ''}</Text>
      </View>
      <Text style={{ color: t.text, fontSize: 18, fontWeight: '600', marginTop: 8, lineHeight: 26 }}>
        Three of these answers are right. Which one is wrong?
      </Text>
      {q.cards.map((c, i) => {
        const isOdd = i === q.odd;
        const show = answered;
        const bg = show ? (isOdd ? t.goodSoft : picked === i ? t.badSoft : t.card) : t.card;
        const bd = show ? (isOdd ? t.good : picked === i ? t.bad : t.border) : t.border;
        return (
          <Pressable key={i} disabled={answered} onPress={() => choose(i)} style={{ marginTop: 12, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: bd, backgroundColor: bg }}>
            <Text style={{ color: t.text, fontSize: 16, lineHeight: 24, fontWeight: '600' }}>{c.q}</Text>
            <Text style={{ color: t.text, fontSize: 16, lineHeight: 24, marginTop: 4 }}>{'→ ' + c.a + (show && isOdd ? '  ✓ odd one' : '')}</Text>
          </Pressable>
        );
      })}
      {answered ? (
        <View style={{ marginTop: 14 }}>
          <Text style={{ color: picked === q.odd ? t.good : t.bad, fontSize: 16, fontWeight: '700' }}>
            {picked === q.odd ? '✓ Correct!' : '✗ Not quite.'}
          </Text>
          <Text style={{ color: t.text, fontSize: 15, lineHeight: 22, marginTop: 4 }}>
            {'The right answer to “' + odd.q + '” is ' + odd.correct + '.'}
          </Text>
          <Btn primary title={index + 1 >= questions.length ? 'Finish' : 'Next'} onPress={next} />
        </View>
      ) : null}
    </Screen>
  );
}
