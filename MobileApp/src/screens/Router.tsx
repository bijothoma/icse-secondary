import React, { useMemo } from 'react';
import { Home, LessonMenu, LockedLesson, SubjectPage } from './Menus';
import { isLocked } from '../lib/demo';
import { FlashcardGame } from '../games/FlashcardGame';
import { FormulaGame } from '../games/FormulaGame';
import { MatchGame } from '../games/MatchGame';
import { TimelineGame } from '../games/TimelineGame';
import { Paper } from './Paper';
import { TextView } from './TextView';
import { CrosswordGame } from '../games/CrosswordGame';
import { GameMenu } from '../games/GameMenu';
import { HangmanGame } from '../games/HangmanGame';
import { OddGame } from '../games/OddGame';
import { mixOf, completedLessons } from '../games/common';
import { useAppState } from '../lib/store';
import { levels, subjects } from '../lib/data';

/** Mirrors the web app's routes: /<level>, /<subject>, /<subject>/<lesson>[/text|translation|summary|summary-en|paper].
 *  With mode "games" (the Games tab, under /games) a lesson opens its games instead:
 *  /games/<subject>/<lesson>[/crossword|hangman|odd]. */
export function Router({ parts, mode = 'browse' }: { parts: string[]; mode?: 'browse' | 'games' | 'review' }) {
  const games = mode === 'games';
  const review = mode === 'review';
  const base = games ? '/games' : review ? '/review' : '';
  const level = levels.find((lv) => lv.id === parts[0]);
  const subject = subjects.find((s) => s.id === parts[0]);
  const lesson = subject && parts[1] ? subject.lessons.find((l) => String(l.no) === parts[1]) : null;
  const view = parts[2];
  const st = useAppState();
  // One object per set of completed lessons, so a game keeps its questions until the ticks change.
  const doneKey = subject ? completedLessons(subject, st.done).map((l) => l.no).join(',') : '';
  const mix = useMemo(() => (subject ? mixOf(subject, st.done) : null), [subject, doneKey]); // eslint-disable-line react-hooks/exhaustive-deps
  if (level) return <Home base={base} />;
  if (!subject) return <Home base={base} />;
  // Flashcards and games are not lesson by lesson: they draw on every lesson of the subject ticked as Completed.
  if (review) return <FlashcardGame subject={subject} />;
  if (games) {
    const game = parts[1];
    if (!game || completedLessons(subject, st.done).length === 0) return <GameMenu subject={subject} />;
    if (game === 'crossword') return <CrosswordGame subject={subject} lesson={mix!} />;
    if (game === 'hangman') return <HangmanGame subject={subject} lesson={mix!} />;
    if (game === 'odd') return <OddGame subject={subject} lesson={mix!} />;
    if (game === 'match') return <MatchGame subject={subject} lesson={mix!} />;
    if (game === 'timeline') return <TimelineGame subject={subject} lesson={mix!} />;
    if (game === 'formula') return <FormulaGame subject={subject} lesson={mix!} />;
    return <GameMenu subject={subject} />;
  }
  if (!lesson) return <SubjectPage subject={subject} base={base} />;
  if (isLocked(subject, lesson)) return <LockedLesson subject={subject} lesson={lesson} />;
  if (lesson.text && view === 'text') return <TextView subject={subject} lesson={lesson} kind="text" withEnglish={false} />;
  if (lesson.text && view === 'translation') return <TextView subject={subject} lesson={lesson} kind="text" withEnglish />;
  if (lesson.summary && view === 'summary') return <TextView subject={subject} lesson={lesson} kind="summary" withEnglish={false} />;
  if (lesson.summary && view === 'summary-en') return <TextView subject={subject} lesson={lesson} kind="summary" withEnglish />;
  if ((lesson.text || lesson.summary) && view !== 'paper') return <LessonMenu subject={subject} lesson={lesson} />;
  return <Paper subject={subject} lesson={lesson} />;
}
