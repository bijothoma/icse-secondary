import React from 'react';
import { Alert, View } from 'react-native';
import { Asset } from 'expo-asset';
import * as Sharing from 'expo-sharing';
import { Btn, Crumbs, go, H1, Muted, Screen, Tile } from '../components/ui';
import { assetModule, LessonMeta, loadJSON, levels, Subject, subjects } from '../lib/data';
import { Check } from '../components/Check';
import { completedLessons } from '../games/common';
import { activeLessons, DEMO, isLocked } from '../lib/demo';
import { buildCards } from '../lib/material';
import { CardState, isDue, toggleDone, useAppState } from '../lib/store';
import { lessonCount, lessonLabel, lessonPath, levelOf } from '../lib/util';

/** "N cards · M due" for a subject (or one lesson) from its flashcards and the saved schedule. */
function cardSummary(subject: Subject, cards: Record<string, CardState>, done: Record<string, true>): string {
  const lessons = completedLessons(subject, done);
  if (lessons.length === 0) return 'Tick lessons as completed to start';
  const now = Date.now();
  let total = 0;
  let due = 0;
  lessons.forEach((l) => {
    const n = buildCards(loadJSON(l.file)).length;
    total += n;
    const prefix = subject.id + '/' + l.no + '#';
    const seen = Object.keys(cards).filter((k) => k.indexOf(prefix) === 0);
    due += n - seen.length + seen.filter((k) => isDue(cards[k], now)).length;
  });
  return total + ' cards · ' + (due ? due + ' to study' : 'all caught up');
}

function completedText(subject: Subject, done: Record<string, true>): string {
  const n = completedLessons(subject, done).length;
  const all = activeLessons(subject).length;
  return n ? n + ' of ' + all + ' lessons completed' : 'Tick lessons as completed to play';
}

/** The user's own subjects (chosen on the welcome page or in Settings), with their course. */
export function Home({ base = '' }: { base?: string }) {
  const st = useAppState();
  const mine = subjects.filter((s) => st.chosen.indexOf(s.id) >= 0);
  const course = levels.find((lv) => lv.id === st.course);
  return (
    <Screen>
      <Crumbs items={[[base === '/games' ? 'Games' : base === '/review' ? 'Review' : 'My subjects', null]]} />
      <H1>{base === '/games' ? 'Games: choose a subject' : base === '/review' ? 'Review: choose a subject' : 'My subjects'}</H1>
      {course ? <Muted>{course.name + ' (' + course.label + ')'}</Muted> : null}
      {mine.length === 0 ? (
        <>
          <Muted>You have not chosen any subjects yet.</Muted>
          <Btn primary title="Choose subjects" onPress={() => go('/more/settings')} />
        </>
      ) : null}
      <View style={{ marginTop: 10 }}>
        {mine.map((s) => (
          <Tile key={s.id} title={s.label || s.name} sub={base === '/review' ? cardSummary(s, st.cards, st.done) : base === '/games' ? completedText(s, st.done) : (s.label ? s.name + ' · ' : '') + lessonCount(s)} path={base + '/' + s.id} />
        ))}
      </View>
    </Screen>
  );
}

// base is '' for the Home tab and '/games' for the Games tab; both show the same course tree.

export function subjectCrumbs(subject: Subject, base = ''): [string, string | null][] {
  return [['My subjects', base || '/'], [subject.label || subject.name, base + '/' + subject.id]];
}

export function lessonCrumbs(subject: Subject, l: LessonMeta, base = ''): [string, string | null][] {
  return [...subjectCrumbs(subject, base), ['Lesson ' + l.no, base + lessonPath(subject, l)]];
}

async function openDownload(file: string) {
  try {
    const asset = Asset.fromModule(assetModule(file));
    await asset.downloadAsync();
    if (!asset.localUri) throw new Error('File not available');
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(asset.localUri, { mimeType: 'application/pdf', dialogTitle: 'Open or save the PDF' });
    } else {
      Alert.alert('Not available', 'Sharing is not available on this device.');
    }
  } catch (e: any) {
    Alert.alert('Could not open the file', String(e && e.message ? e.message : e));
  }
}

export function SubjectPage({ subject, base = '' }: { subject: Subject; base?: string }) {
  const lv = levelOf(subject);
  // Games are played per lesson; the full model papers are for the Home tab.
  const lessons = base ? subject.lessons.filter((l) => !l.tag) : subject.lessons;
  return (
    <Screen>
      <Crumbs items={[['My subjects', base || '/'], [subject.label || subject.name, null]]} />
      <Muted>{lv.name + ' (' + lv.label + ')'}</Muted>
      <H1>{subject.label || subject.name}</H1>
      {!base && !DEMO && (subject.downloads || []).map((d) => (
        <View key={d.file} style={{ marginBottom: 8 }}>
          <Btn title={'⬇ ' + d.title} onPress={() => openDownload(d.file)} />
        </View>
      ))}
      {lessons.length === 0 ? <Muted>No lessons added yet.</Muted> : null}
      <View style={{ marginTop: 8 }}>
        {lessons.map((l) => (
          <Tile key={l.no + (l.tag || '')} title={l.button || l.title} sub={lessonLabel(l)} subFirst locked={isLocked(subject, l)} path={base + lessonPath(subject, l)} />
        ))}
      </View>
    </Screen>
  );
}

/** Shown in the demo when a locked lesson is opened by its address. */
export function LockedLesson({ subject, lesson }: { subject: Subject; lesson: LessonMeta }) {
  return (
    <Screen>
      <Crumbs items={[...subjectCrumbs(subject), [lessonLabel(lesson), null]]} />
      <H1>Available in the full version</H1>
      <Muted>This demo includes the first two lessons of each subject.</Muted>
      <Btn primary title="Back to the lessons" onPress={() => go('/' + subject.id)} />
    </Screen>
  );
}

export function LessonMenu({ subject, lesson }: { subject: Subject; lesson: LessonMeta }) {
  const base = lessonPath(subject, lesson);
  const st = useAppState();
  return (
    <Screen>
      <Crumbs items={[...subjectCrumbs(subject), ['Lesson ' + lesson.no, null]]} />
      <Muted>{lessonLabel(lesson)}</Muted>
      <H1>{lesson.title}</H1>
      {!lesson.tag && st.chosen.indexOf(subject.id) >= 0 ? (
        <Check label="Completed" on={!!st.done[subject.id + '/' + lesson.no]} onPress={() => toggleDone(subject.id + '/' + lesson.no)} />
      ) : null}
      {lesson.text ? <Tile title="Lesson" sub="Read" subFirst path={base + '/text'} /> : null}
      {lesson.text ? <Tile title="Lesson with translation" sub="Read with English" subFirst path={base + '/translation'} /> : null}
      {lesson.summary ? <Tile title="Summary" sub="Revise" subFirst path={base + '/summary'} /> : null}
      <Tile title="Model question paper" sub="Practise" subFirst path={base + '/paper'} />
    </Screen>
  );
}
