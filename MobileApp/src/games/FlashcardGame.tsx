import React, { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Btn, Crumbs, H1, Screen, go } from '../components/ui';
import { Subject } from '../lib/data';
import { Card } from '../lib/material';
import { isDue, recordGame, reviewCard, toggleBookmark, useAppState } from '../lib/store';
import { useTheme } from '../lib/theme';
import { shuffle } from '../lib/util';
import { completedLessons, GameHeader, lessonMaterial, mixOf, NeedCompleted, ResultBox } from './common';

function reviewCrumbs(subject: Subject): [string, string | null][] {
  return [['Review', '/review'], [subject.label || subject.name, null]];
}

function BackToReview() {
  return <Btn title="Back to review" onPress={() => go('/review')} />;
}

const SESSION = 15;
const FLIP_MS = 750;

/** Spaced repetition over one mixed deck: the cards of every lesson of the subject that is ticked as Completed. */
export function FlashcardGame({ subject }: { subject: Subject }) {
  const { done } = useAppState();
  const all = useMemo(() => lessonMaterial(subject, mixOf(subject, done)).cards, [subject, done]);
  const [run, setRun] = useState(0);
  if (completedLessons(subject, done).length === 0) return <NeedCompleted subject={subject} crumbs={reviewCrumbs(subject)} />;
  if (all.length === 0) {
    return (
      <Screen>
        <Crumbs items={reviewCrumbs(subject)} />
        <H1>No cards</H1>
        <BackToReview />
      </Screen>
    );
  }
  return <Session key={run} subject={subject} all={all} onMore={() => setRun(run + 1)} />;
}

/** A card that turns over when tapped. A hidden copy of the longest side keeps the height the same on both faces. */
function FlipCard({ card, flipped, onFlip }: { card: Card; flipped: boolean; onFlip: () => void }) {
  const t = useTheme();
  const [turn] = useState(() => new Animated.Value(0));
  useEffect(() => {
    // A slow, eased turn so the card can be followed with the eye.
    Animated.timing(turn, { toValue: flipped ? 1 : 0, duration: FLIP_MS, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }).start();
  }, [flipped, turn]);
  const rotate = (from: string, to: string) => turn.interpolate({ inputRange: [0, 1], outputRange: [from, to] });
  const face = { position: 'absolute' as const, top: 0, left: 0, right: 0, bottom: 0, padding: 20, borderRadius: 18, borderWidth: 2, justifyContent: 'center' as const, backfaceVisibility: 'hidden' as const };
  const label = { fontSize: 12, fontWeight: '800' as const, letterSpacing: 1, marginBottom: 8 };
  return (
    <Pressable onPress={onFlip} accessibilityLabel={flipped ? 'Show the question' : 'Show the answer'} style={{ marginTop: 12 }}>
      <View style={{ minHeight: 240, padding: 20, opacity: 0 }}>
        <Text style={{ fontSize: 12, marginBottom: 8 }}>ANSWER</Text>
        <Text style={{ fontSize: 19, lineHeight: 28 }}>{card.back + '\n\n' + card.front}</Text>
      </View>
      <Animated.View style={[face, { backgroundColor: t.card, borderColor: t.accent, transform: [{ perspective: 1000 }, { rotateY: rotate('0deg', '180deg') }] }]}>
        <Text style={[label, { color: t.accent }]}>{card.kind === 'formula' ? 'FORMULA' : 'QUESTION'}</Text>
        <Text style={{ color: t.text, fontSize: 20, lineHeight: 30, fontWeight: '700' }}>{card.front}</Text>
        <Text style={{ color: t.muted, fontSize: 13, marginTop: 16 }}>{card.kind === 'formula' ? 'Tap to see the formula' : 'Tap to flip'}</Text>
      </Animated.View>
      <Animated.View style={[face, { backgroundColor: t.goodSoft, borderColor: t.good, transform: [{ perspective: 1000 }, { rotateY: rotate('180deg', '360deg') }] }]}>
        <Text style={[label, { color: t.good }]}>{card.kind === 'formula' ? 'FORMULA' : 'ANSWER'}</Text>
        <Text style={{ color: t.text, fontSize: 19, lineHeight: 28, fontWeight: '500' }}>{card.back}</Text>
        <Text style={{ color: t.muted, fontSize: 14, lineHeight: 21, marginTop: 14 }}>{card.front}</Text>
      </Animated.View>
    </Pressable>
  );
}

function Session({ subject, all, onMore }: { subject: Subject; all: Card[]; onMore: () => void }) {
  const t = useTheme();
  const st = useAppState();
  // Due cards first, then new ones drawn at random from every completed lesson; fixed for the session.
  const [first] = useState<Card[]>(() => {
    const now = Date.now();
    const due = all.filter((c) => st.cards[c.id] && isDue(st.cards[c.id], now)).sort((a, b) => st.cards[a.id].due - st.cards[b.id].due);
    const fresh = all.filter((c) => !st.cards[c.id]);
    return [...due, ...shuffle(fresh)].slice(0, SESSION);
  });
  const total = first.length;
  const [deck, setDeck] = useState<Card[]>(first);
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);
  const [missed, setMissed] = useState<Record<string, true>>({});

  const finished = total > 0 && pos >= deck.length;
  useEffect(() => {
    if (finished) recordGame('flash', true);
  }, [finished]);

  const waiting = all.filter((c) => st.cards[c.id] && !isDue(st.cards[c.id])).length;
  const crumbs = <Crumbs items={reviewCrumbs(subject)} />;

  if (total === 0) {
    return (
      <Screen>
        {crumbs}
        <H1>All caught up</H1>
        <Text style={{ color: t.text, fontSize: 16, lineHeight: 24 }}>
          {'Every card is scheduled for later. Come back when they are due.'}
        </Text>
        <BackToReview />
      </Screen>
    );
  }

  if (pos >= deck.length) {
    const left = all.filter((c) => !st.cards[c.id]).length;
    return (
      <Screen>
        {crumbs}
        <ResultBox
          title="Session complete"
          lines={[
            known + ' of ' + total + ' known first time',
            Object.keys(missed).length ? Object.keys(missed).length + ' will come back sooner' : 'Nothing to repeat',
            waiting ? waiting + ' cards are scheduled for later' : ''
          ].filter(Boolean)}
        >
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
            {left > 0 ? <Btn primary title={'Study more (' + left + ' new)'} onPress={onMore} /> : null}
            <BackToReview />
          </View>
        </ResultBox>
      </Screen>
    );
  }

  const card = deck[pos];
  const [, , lessonNo] = /^(.+?)\/(\d+)#/.exec(card.id) || [];
  const bmId = subject.id + '|' + lessonNo + '|' + card.front;
  const saved = st.bookmarks.some((b) => b.id === bmId);

  function next() {
    setPos(pos + 1);
    setFlipped(false);
  }
  function rate(ok: boolean) {
    reviewCard(card.id, ok);
    if (ok) {
      if (!missed[card.id]) setKnown(known + 1);
    } else {
      setMissed({ ...missed, [card.id]: true });
      setDeck([...deck, card]); // comes round again at the end of this session
    }
    next();
  }

  return (
    <Screen>
      {crumbs}
      <GameHeader label={'FLASHCARDS · ' + (pos + 1) + ' of ' + deck.length} right={known + ' known'} />
      <Text style={{ color: t.muted, fontSize: 13, marginTop: 6 }}>{'From Lesson ' + lessonNo + ' · mixed lessons'}</Text>
      <FlipCard key={pos} card={card} flipped={flipped} onFlip={() => setFlipped(!flipped)} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', flex: 1 }}>
          {flipped ? (
            <>
              <Btn title="Again" onPress={() => rate(false)} />
              <Btn primary title="Got it" onPress={() => rate(true)} />
            </>
          ) : null}
          <Btn title="Next ›" onPress={next} />
        </View>
        <Pressable
          hitSlop={10}
          accessibilityLabel={saved ? 'Remove bookmark' : 'Bookmark this card'}
          onPress={() => toggleBookmark({ id: bmId, subjectId: subject.id, lessonNo: Number(lessonNo), q: card.front, answer: card.back })}
          style={{ marginTop: 8 }}
        >
          <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={28} color={saved ? t.accent : t.muted} />
        </Pressable>
      </View>
    </Screen>
  );
}
