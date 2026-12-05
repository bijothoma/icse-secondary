import React from 'react';
import { Crumbs, H1, Muted, Screen, Tile } from '../components/ui';
import { Subject } from '../lib/data';
import { useAppState } from '../lib/store';
import { completedLessons, lessonMaterial, mixOf, NeedCompleted } from './common';

/** The games for a subject, reached from Games → subject. They draw on every lesson ticked as Completed.
 *  Timeline Sort and Formula Builder appear only when those lessons have the material. */
export function GameMenu({ subject }: { subject: Subject }) {
  const { done } = useAppState();
  const base = '/games/' + subject.id;
  const crumbs: [string, string | null][] = [['Games', '/games'], [subject.label || subject.name, null]];
  const lessons = completedLessons(subject, done);
  if (lessons.length === 0) return <NeedCompleted subject={subject} crumbs={crumbs} />;
  const m = lessonMaterial(subject, mixOf(subject, done));
  return (
    <Screen>
      <Crumbs items={crumbs} />
      <Muted>{'From ' + lessons.length + (lessons.length === 1 ? ' completed lesson' : ' completed lessons')}</Muted>
      <H1>{subject.label || subject.name}</H1>
      <Tile title="Crossword" sub="Fill the grid from clues taken from your lessons" path={base + '/crossword'} />
      <Tile title="Word Hangman" sub="Read the clue and guess the word letter by letter" path={base + '/hangman'} />
      <Tile title="Odd Man Out" sub="Three answers are right, one is wrong: spot it" path={base + '/odd'} />
      {m.pairs.length >= 5 ? <Tile title="Match the Pairs" sub="Join each term with its answer" path={base + '/match'} /> : null}
      {m.events.length >= 4 ? <Tile title="Timeline Sort" sub="Put the events in order of date" path={base + '/timeline'} /> : null}
      {m.formulas.length >= 3 ? <Tile title="Formula Builder" sub="Put the pieces of each formula in order" path={base + '/formula'} /> : null}
    </Screen>
  );
}
