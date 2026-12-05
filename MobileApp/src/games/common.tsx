import React from 'react';
import { Text, View } from 'react-native';
import { Btn, Crumbs, go, H1, Muted, Screen } from '../components/ui';
import { LessonMeta, loadJSON, Subject } from '../lib/data';
import { buildCards, buildEvents, buildFormulaCards, buildFormulas, buildMatchPairs, Card, FormulaItem, lessonTexts, MatchPair, TimelineEvent } from '../lib/material';
import { buildPool, Pool } from '../lib/pool';
import { useTheme } from '../lib/theme';
import { lessonPath } from '../lib/util';
import { lessonCrumbs } from '../screens/Menus';

const cache: Record<string, Pool> = {};

/** Words and facts for a lesson's games (cached). Hangman may use two-word answers, crosswords may not. */
export function lessonPool(subject: Subject, lesson: LessonMeta, twoWords: boolean): Pool {
  const parts = (lesson as Mix).parts;
  const k = (parts ? subject.id + '*' + parts.map((p) => p.no).join(',') : lesson.file) + (twoWords ? '#2' : '#1');
  if (!cache[k]) {
    if (!parts) cache[k] = buildPool(loadJSON(lesson.file), twoWords);
    else {
      const words = new Set<string>();
      const qs = new Set<string>();
      const merged: Pool = { pairs: [], facts: [] };
      parts.forEach((p) => {
        const one = lessonPool(subject, p, twoWords);
        one.pairs.forEach((x) => { if (!words.has(x.word)) { words.add(x.word); merged.pairs.push(x); } });
        one.facts.forEach((x) => { if (!qs.has(x.q)) { qs.add(x.q); merged.facts.push(x); } });
      });
      cache[k] = merged;
    }
  }
  return cache[k];
}

/** All the lessons the user has ticked as Completed in a subject; games and flashcards draw on these together. */
export type Mix = LessonMeta & { parts: LessonMeta[] };

export function completedLessons(subject: Subject, done: Record<string, true>): LessonMeta[] {
  return subject.lessons.filter((l) => !l.tag && done[subject.id + '/' + l.no]);
}

export function mixOf(subject: Subject, done: Record<string, true>): Mix {
  return { no: 0, title: 'Completed lessons', file: '*', parts: completedLessons(subject, done) };
}

export function gameCrumbs(subject: Subject, lesson: LessonMeta, game: string): [string, string | null][] {
  if ((lesson as Mix).parts) return [['Games', '/games'], [subject.label || subject.name, '/games/' + subject.id], [game, null]];
  return [...lessonCrumbs(subject, lesson, '/games'), [game, null]];
}

export function gamesHome(subject: Subject, lesson: LessonMeta): string {
  return (lesson as Mix).parts ? '/games/' + subject.id : '/games' + lessonPath(subject, lesson);
}

export function ResultBox({ title, lines, children }: { title: string; lines?: string[]; children?: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ marginTop: 16, padding: 16, borderRadius: 14, backgroundColor: t.goodSoft, borderWidth: 1, borderColor: t.good }}>
      <Text style={{ color: t.text, fontSize: 22, fontWeight: '700' }}>{title}</Text>
      {(lines || []).map((l, i) => (
        <Text key={i} style={{ color: t.text, fontSize: 16, lineHeight: 24, marginTop: 4 }}>{l}</Text>
      ))}
      {children}
    </View>
  );
}

export function BackToGames({ subject, lesson }: { subject: Subject; lesson: LessonMeta }) {
  return <Btn title="Back to games" onPress={() => go(gamesHome(subject, lesson))} />;
}

export type Material = { cards: Card[]; pairs: MatchPair[]; events: TimelineEvent[]; formulas: FormulaItem[] };
const matCache: Record<string, Material> = {};

/** Subjects whose lessons carry formulas worth rebuilding (Physics, Chemistry, Maths, general Science). */
export const FORMULA_SUBJECTS = ['physics', 'chemistry', 'sr-maths', 'maths', 'science'];

/** Flashcards, match pairs, dated events and formulas for a lesson (cached). */
export function lessonMaterial(subject: Subject, lesson: LessonMeta): Material {
  const parts = (lesson as Mix).parts;
  const k = parts ? subject.id + '*' + parts.map((p) => p.no).join(',') : lesson.file;
  if (parts && !matCache[k]) {
    const mats = parts.map((p) => lessonMaterial(subject, p));
    const uniq = <T,>(items: T[], key: (x: T) => string) => {
      const seen = new Set<string>();
      return items.filter((x) => { const id = key(x); if (seen.has(id)) return false; seen.add(id); return true; });
    };
    matCache[k] = {
      cards: mats.reduce((a, m) => a.concat(m.cards), [] as Card[]),
      pairs: uniq(mats.reduce((a, m) => a.concat(m.pairs), [] as MatchPair[]), (x) => x.left),
      events: uniq(mats.reduce((a, m) => a.concat(m.events), [] as TimelineEvent[]), (x) => String(x.year)).sort((a, b) => a.year - b.year),
      formulas: uniq(mats.reduce((a, m) => a.concat(m.formulas), [] as FormulaItem[]), (x) => x.formula)
    };
  }
  if (!matCache[k]) {
    const paper = loadJSON(lesson.file);
    let summary: any = null;
    try { summary = lesson.summary ? loadJSON(lesson.summary) : null; } catch { summary = null; }
    const texts = lessonTexts(paper, summary);
    let bank: any = null;
    try { bank = loadJSON('data/' + subject.id + '/formulas.json'); } catch { bank = null; } // formulas are optional
    const cards = [...buildCards(paper), ...buildFormulaCards(bank, lesson.no)].map((c) => ({ ...c, id: subject.id + '/' + lesson.no + '#' + c.id }));
    matCache[k] = {
      cards,
      pairs: buildMatchPairs(paper),
      events: buildEvents(texts),
      formulas: FORMULA_SUBJECTS.indexOf(subject.id) >= 0 ? buildFormulas(texts) : []
    };
  }
  return matCache[k];
}

/** One-line "k of n" header shared by the new games. */
export function GameHeader({ label, right }: { label: string; right?: string }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
      <Text style={{ color: t.muted, fontSize: 13, fontWeight: '700' }}>{label}</Text>
      <Text style={{ color: t.year, fontSize: 13, fontWeight: '700' }}>{right || ''}</Text>
    </View>
  );
}

export function NotEnough({ subject, lesson, game, text }: { subject: Subject; lesson: LessonMeta; game: string; text: string }) {
  return (
    <Screen>
      <Crumbs items={gameCrumbs(subject, lesson, game)} />
      <H1>{game}</H1>
      <Muted>{text}</Muted>
      <BackToGames subject={subject} lesson={lesson} />
    </Screen>
  );
}


/** Shown instead of a game or the flashcards while no lesson of the subject is ticked as Completed. */
export function NeedCompleted({ subject, crumbs }: { subject: Subject; crumbs: [string, string | null][] }) {
  return (
    <Screen>
      <Crumbs items={crumbs} />
      <H1>Tick some lessons first</H1>
      <Muted>
        {'Flashcards and games are made from the lessons you have finished. Open a lesson of ' + (subject.label || subject.name) + ', tick "Completed", then come back here.'}
      </Muted>
      <Btn primary title="Go to the lessons" onPress={() => go('/' + subject.id)} />
    </Screen>
  );
}
