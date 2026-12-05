import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Btn, Crumbs, H1, Muted, Screen, go, paras } from '../components/ui';
import { assetModule, LessonMeta, loadJSON, Subject } from '../lib/data';
import { useScore } from '../lib/score';
import { recordAnswer, recordPaperComplete, toggleBookmark, useAppState } from '../lib/store';
import { FONT, Theme, useTheme } from '../lib/theme';
import { LETTERS, lessonLabel, loadQuotes, noteWith, quoteFor, shuffle } from '../lib/util';
import { lessonCrumbs, subjectCrumbs } from './Menus';

const PaperCtx = createContext<{ subject: Subject; lesson: LessonMeta } | null>(null);

type Extra = { quote?: string; note?: string; heads: string[] } | null;

export function Paper({ subject, lesson }: { subject: Subject; lesson: LessonMeta }) {
  const t = useTheme();
  const { score, setScore } = useScore();
  const [round, setRound] = useState(0);
  const paper = useMemo(() => {
    loadQuotes(subject);
    return loadJSON(lesson.file);
  }, [subject, lesson]);
  // Every shuffle starts a fresh score; questions register themselves as they mount.
  useEffect(() => { setScore(() => ({ right: 0, done: 0, total: 0 })); }, [round, setScore]);

  // Malayalam model papers: no "Show answer" buttons until the student asks for them at the bottom.
  const hold = subject.id === 'malayalam' && lesson.tag === 'Full paper';
  const [answersOn, setAnswersOn] = useState(!hold);

  // Save the result once every choice question of this round has been answered.
  const savedRound = useRef(-1);
  useEffect(() => {
    if (score.total > 0 && score.done === score.total && savedRound.current !== round) {
      savedRound.current = round;
      recordPaperComplete(subject.id + '/' + lesson.no, score.right, score.total);
    }
  }, [score, round, subject, lesson]);

  return (
    <PaperCtx.Provider value={{ subject, lesson }}>
    <Screen showScore>
      <Crumbs items={lesson.text || lesson.summary ? lessonCrumbs(subject, lesson) : subjectCrumbs(subject)} />
      <Muted>{lessonLabel(lesson)}</Muted>
      <H1>{paper.title}</H1>
      {paper.author ? <Text style={{ color: t.text, fontSize: 16 }}>{paper.author}</Text> : null}
      {paper.meta ? <Muted>{paper.meta}</Muted> : null}
      {paper.instructions && paper.instructions.length
        ? paper.instructions.map((s: string, i: number) => (
            <Text key={i} style={{ color: t.text, fontSize: 16, lineHeight: 24, marginTop: 4 }}>{'• ' + s}</Text>
          ))
        : null}
      <Btn title="Shuffle & start again" onPress={() => setRound(round + 1)} />
      <View key={round}>
        {paper.sections.map((sec: any) => (
          <Section key={sec.no} sec={sec} subject={subject} lesson={lesson} answersOn={answersOn} />
        ))}
      </View>
      {hold ? (
        <Btn title={answersOn ? 'Hide answer buttons' : 'Show answer'} onPress={() => setAnswersOn(!answersOn)} />
      ) : null}
      <View style={{ marginTop: 16, padding: 14, borderRadius: 12, backgroundColor: t.accentSoft }}>
        <Text style={{ color: t.text, fontSize: 16 }}>
          {score.total
            ? 'Choice questions: ' + score.right + ' of ' + score.total +
              ' right on the first try (' + score.done + ' answered).'
            : ''}
        </Text>
        <Btn primary title="Try again with a new shuffle" onPress={() => setRound(round + 1)} />
      </View>
      {!lesson.tag ? (
        <View style={{ marginTop: 12 }}>
          <Btn title="Play games for this lesson" onPress={() => go('/games/' + subject.id + '/' + lesson.no)} />
        </View>
      ) : null}
    </Screen>
    </PaperCtx.Provider>
  );
}

function Section({ sec, subject, lesson, answersOn }: { sec: any; subject: Subject; lesson: LessonMeta; answersOn: boolean }) {
  const t = useTheme();
  // fixed: keep the printed order (e.g. blanks (i), (ii), (iii) of a passage).
  const qs: any[] = useMemo(() => (sec.fixed ? sec.questions : shuffle(sec.questions)), [sec]);
  // Options for a "match" section are all the right-hand items of that section.
  const matchPool: string[] = useMemo(
    () => sec.questions.filter((q: any) => q.type === 'match').map((q: any) => q.right),
    [sec]
  );
  return (
    <View style={{ marginTop: 20 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: t.border, paddingBottom: 4 }}>
        <Text style={{ color: t.text, fontSize: 20, fontWeight: '700', flexShrink: 1, lineHeight: 30 }}>{sec.no + '. ' + sec.title}</Text>
        <Text style={{ color: t.muted, fontSize: 15, marginLeft: 8 }}>{sec.marks}</Text>
      </View>
      {sec.note ? <Text style={{ color: t.muted, fontSize: 16, marginVertical: 6 }}>{sec.note}</Text> : null}
      {sec.passage ? (
        <View style={{ padding: 12, borderRadius: 10, backgroundColor: t.card, borderColor: t.border, borderWidth: 1, marginVertical: 8 }}>
          <Text style={{ color: t.text, fontSize: FONT - 1, lineHeight: 28 }}>{sec.passage}</Text>
        </View>
      ) : null}
      {qs.map((q: any, i: number) => {
        const num = sec.no + '.' + (i + 1);
        const extra: Extra = quoteFor(subject, lesson, q);
        if (q.type === 'mcq') {
          const correct = q.options[LETTERS.indexOf(q.answer)];
          return (
            <Choice key={num} num={num} text={q.q} years={q.years} options={q.options} correct={correct}
              note={noteWith(q, extra)} image={q.image} fixed={q.fixed} work={q.work} extra={extra} />
          );
        }
        if (q.type === 'match') {
          return (
            <Choice key={num} num={num} text={q.left + ' — ?'} years={q.years} options={matchPool} correct={q.right}
              note={noteWith(q, extra)} extra={extra} />
          );
        }
        return <Open key={num} num={num} q={q} extra={extra} answersOn={answersOn} />;
      })}
    </View>
  );
}

function BookmarkButton({ text, answer }: { text: string; answer: string }) {
  const t = useTheme();
  const ctx = useContext(PaperCtx);
  const { bookmarks } = useAppState();
  if (!ctx) return null;
  const id = ctx.subject.id + '|' + ctx.lesson.no + '|' + text;
  const on = bookmarks.some((b) => b.id === id);
  return (
    <Pressable
      hitSlop={10}
      accessibilityLabel={on ? 'Remove bookmark' : 'Bookmark this question'}
      onPress={() => toggleBookmark({ id, subjectId: ctx.subject.id, lessonNo: ctx.lesson.no, q: text, answer })}
    >
      <Ionicons name={on ? 'bookmark' : 'bookmark-outline'} size={26} color={on ? t.accent : t.muted} />
    </Pressable>
  );
}

function QuestionText({ num, text, years, image, answer }: { num: string; text: string; years?: string[]; image?: string; answer?: string }) {
  const t = useTheme();
  return (
    <View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
      <Text style={{ flex: 1, color: t.text, fontSize: FONT, lineHeight: 30, fontWeight: '600' }}>
        <Text style={{ color: t.muted, fontWeight: '400' }}>{num + '  '}</Text>
        {text}
        {(years || []).map((y, i) => (
          <Text key={i} style={{ color: t.year, backgroundColor: t.yearSoft, fontSize: 13, fontWeight: '400' }}>{'  ' + y + ' '}</Text>
        ))}
      </Text>
      {answer ? <BookmarkButton text={text} answer={answer} /> : null}
      </View>
      {image ? <QuestionImage path={image} /> : null}
    </View>
  );
}

function QuestionImage({ path }: { path: string }) {
  const src = Image.resolveAssetSource(assetModule(path) as any);
  const ratio = src && src.width && src.height ? src.width / src.height : 1.4;
  return <Image source={src} style={{ width: '100%', aspectRatio: ratio, marginVertical: 8 }} resizeMode="contain" />;
}

function QuoteBlock({ extra, t }: { extra: Extra; t: Theme }) {
  if (!extra) return null;
  return (
    <View>
      {extra.quote ? (
        <View style={{ borderLeftWidth: 3, borderLeftColor: t.accent, paddingLeft: 10, marginVertical: 6 }}>
          <Text style={{ color: t.muted, fontSize: 14 }}>{extra.heads[0]}</Text>
          {paras(extra.quote, t)}
        </View>
      ) : null}
      {extra.note ? (
        <Text style={{ color: t.text, fontSize: FONT - 1, lineHeight: 28 }}>
          <Text style={{ fontWeight: '700' }}>{extra.heads[1] + ': '}</Text>{extra.note}
        </Text>
      ) : null}
    </View>
  );
}

// Marks an option as right or wrong with a symbol as well as a colour, so it also reads in greyscale.
function Choice(props: {
  num: string; text: string; years?: string[]; options: string[]; correct: string; note: string | null;
  image?: string; fixed?: boolean; work?: string; extra: Extra;
}) {
  const t = useTheme();
  const { setScore } = useScore();
  const { num, text, years, options, correct, note, image, fixed, work, extra } = props;
  const shown = useMemo(() => (fixed ? options.slice() : shuffle(options)), [options, fixed]);
  const [picked, setPicked] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const firstTry = useRef(true);
  const counted = useRef(false);

  useEffect(() => {
    // Register the question once so the total is right even before anything is answered.
    if (!counted.current) {
      counted.current = true;
      setScore((s) => ({ ...s, total: s.total + 1 }));
    }
  }, [setScore]);

  const finish = useCallback((right: boolean) => {
    setFinished(true);
    recordAnswer(right);
    setScore((s) => ({ ...s, done: s.done + 1, right: s.right + (right ? 1 : 0) }));
  }, [setScore]);

  const choose = (i: number) => {
    if (finished) return;
    if (shown[i] === correct) {
      setPicked([...picked, i]);
      finish(firstTry.current);
    } else {
      firstTry.current = false;
      setPicked([...picked, i]);
    }
  };

  const reveal = () => { setRevealed(true); finish(false); };
  const wrongShown = picked.length > 0 && !finished;
  const correctIdx = shown.indexOf(correct);

  return (
    <View style={{ marginTop: 16, padding: 12, borderRadius: 12, backgroundColor: t.card, borderWidth: 1, borderColor: t.border }}>
      <QuestionText num={num} text={text} years={years} image={image} answer={correct + (work ? '\n' + work : '')} />
      <View style={{ marginTop: 6 }}>
        {shown.map((opt, i) => {
          const isCorrect = i === correctIdx && (finished || revealed);
          const isWrong = picked.includes(i) && shown[i] !== correct;
          const bg = isCorrect ? t.goodSoft : isWrong ? t.badSoft : t.card;
          const bd = isCorrect ? t.good : isWrong ? t.bad : t.border;
          return (
            <Pressable key={i} disabled={finished || isWrong} onPress={() => choose(i)}
              style={{ flexDirection: 'row', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: bd, backgroundColor: bg, marginTop: 6 }}>
              <Text style={{ color: t.muted, fontSize: FONT - 1, width: 32 }}>{'(' + LETTERS.charAt(i) + ')'}</Text>
              <Text style={{ color: t.text, fontSize: FONT - 1, lineHeight: 26, flex: 1 }}>{opt}</Text>
              {isCorrect ? <Text style={{ color: t.good, fontSize: 18, fontWeight: '700' }}>{' ✓'}</Text> : null}
              {isWrong ? <Text style={{ color: t.bad, fontSize: 18, fontWeight: '700' }}>{' ✗'}</Text> : null}
            </Pressable>
          );
        })}
      </View>
      {finished ? (
        <Text style={{ color: t.good, fontSize: 16, marginTop: 8, fontWeight: '600' }}>
          {revealed ? 'The correct answer is marked ✓.' : '✓ Correct!'}
        </Text>
      ) : wrongShown ? (
        <Text style={{ color: t.bad, fontSize: 16, marginTop: 8, fontWeight: '600' }}>✗ Not quite — try again, or see the answer.</Text>
      ) : null}
      {wrongShown ? <Btn title="Show answer" onPress={reveal} /> : null}
      {finished && (note || work || extra) ? (
        <View style={{ marginTop: 8 }}>
          {work ? (
            <View style={{ padding: 10, borderRadius: 10, backgroundColor: t.accentSoft }}>
              <Text style={{ color: t.text, fontWeight: '700', fontSize: FONT - 1 }}>Working</Text>
              {paras(work, t)}
            </View>
          ) : null}
          <QuoteBlock extra={extra} t={t} />
          {note ? <Text style={{ color: t.muted, fontSize: 15, marginTop: 4 }}>{note}</Text> : null}
        </View>
      ) : null}
    </View>
  );
}

function Keywords({ words, t }: { words?: string[]; t: Theme }) {
  if (!words || !words.length) return null;
  return (
    <Text style={{ color: t.text, fontSize: FONT - 1, lineHeight: 28, marginTop: 6 }}>
      <Text style={{ fontWeight: '700' }}>Keywords: </Text>{words.join(', ')}
    </Text>
  );
}

// q.or is an internal choice: { q, answer } asked as an alternative to the main question.
function Open({ num, q, extra, answersOn }: { num: string; q: any; extra: Extra; answersOn: boolean }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const note = noteWith(q, extra);
  return (
    <View style={{ marginTop: 16, padding: 12, borderRadius: 12, backgroundColor: t.card, borderWidth: 1, borderColor: t.border }}>
      <QuestionText num={num} text={q.q} years={q.years} image={q.image} answer={q.answer + (q.or ? '\nOR\n' + q.or.answer : '')} />
      {q.or ? (
        <View>
          <Text style={{ color: t.muted, fontWeight: '700', marginVertical: 6 }}>OR</Text>
          <Text style={{ color: t.text, fontSize: FONT, lineHeight: 30, fontWeight: '600' }}>{q.or.q}</Text>
        </View>
      ) : null}
      {answersOn ? <Btn title={open ? 'Hide answer' : 'Show answer'} onPress={() => setOpen(!open)} /> : null}
      {answersOn && open ? (
        <View style={{ marginTop: 8, padding: 10, borderRadius: 10, backgroundColor: t.accentSoft }}>
          {paras(q.answer, t)}
          <Keywords words={q.keywords} t={t} />
          {q.or ? (
            <View>
              <Text style={{ color: t.muted, fontWeight: '700', marginVertical: 6 }}>OR</Text>
              {paras(q.or.answer, t)}
              <Keywords words={q.or.keywords} t={t} />
            </View>
          ) : null}
          <QuoteBlock extra={extra} t={t} />
          {note ? <Text style={{ color: t.muted, fontSize: 15, marginTop: 4 }}>{note}</Text> : null}
        </View>
      ) : null}
    </View>
  );
}
