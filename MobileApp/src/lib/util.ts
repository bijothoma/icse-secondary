import { levels, loadJSON, Subject, LessonMeta, Level } from './data';
import { DEMO, DEMO_LESSONS } from './demo';

export const LETTERS = 'ABCDEFGH';

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

/** A subject without a level belongs to Secondary. */
export function levelOf(s: Subject): Level {
  return levels.find((lv) => lv.id === (s.level || 'secondary')) || levels[0];
}

export function lessonLabel(l: LessonMeta): string {
  return l.tag || 'Lesson ' + l.no;
}

export function lessonCount(s: Subject): string {
  const n = s.lessons.filter((l) => !l.tag).length;
  if (DEMO && n) return Math.min(n, DEMO_LESSONS) + ' of ' + n + ' lessons in the demo';
  const papers = s.lessons.length - n;
  if (!s.lessons.length) return 'Coming soon';
  return n + ' lesson' + (n > 1 ? 's' : '') + (papers ? ' · ' + papers + ' full paper' + (papers > 1 ? 's' : '') : '');
}

export function lessonPath(subject: Subject, l: LessonMeta): string {
  return '/' + subject.id + '/' + l.no;
}

// Full papers name each question's lesson in its note ("പാഠം 5: …" or "पाठ 5: …").
export const LESSON_TAG = /(?:^| · )((?:പാഠം|पाठ) (\d+): .*)$/;

/** Loads the lesson quotes of a subject once (the copyrighted local/ quotes are not part of the app). */
export function loadQuotes(subject: Subject): void {
  if (!subject.quotes || subject.quoteMap) return;
  const map: Record<string, any> = {};
  try {
    const data = loadJSON(subject.quotes);
    for (const k of Object.keys(data)) map[k] = { ...(map[k] || {}), ...data[k] };
  } catch {
    // quotes are optional
  }
  subject.quoteMap = map;
}

export function quoteFor(subject: Subject, lessonMeta: LessonMeta, q: any): any {
  if (!subject.quoteMap) return null;
  const tag = q.note && q.note.match(LESSON_TAG);
  const text = q.type === 'match' ? q.left : q.q.replace(/^\(‘[^’]*’\) /, '');
  const extra = subject.quoteMap[(tag ? tag[2] : lessonMeta.no) + '|' + text];
  if (!extra) return null;
  return { ...extra, heads: subject.quoteHeads || ['പാഠഭാഗം', 'വിശദീകരണം'] };
}

/** The explanation takes the place of the question's own short note; a lesson tag stays. */
export function noteWith(q: any, extra: any): string | null {
  if (!extra || !extra.note || !q.note) return q.note || null;
  const tag = q.note.match(LESSON_TAG);
  return tag ? tag[1] : null;
}
