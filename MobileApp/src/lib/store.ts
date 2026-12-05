import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

export type Bookmark = { id: string; subjectId: string; lessonNo: number; q: string; answer: string; at: number };
export type PaperStat = { completed: number; best: number; last: number; at: number };
export type GameStat = { plays: number; wins: number };
export type AppState = {
  loaded: boolean;
  bookmarks: Bookmark[];
  papers: Record<string, PaperStat>; // key: "<subjectId>/<lessonNo>"
  games: Record<string, GameStat>; // key: crossword | hangman | odd
  days: string[]; // YYYY-MM-DD of days with any activity
  answered: number; // first-try choice questions answered
  correct: number; // ...of which right on the first try
  course: string | null; // chosen level id (settings)
  chosen: string[]; // subject ids the user plans to write
  done: Record<string, true>; // lessons ticked as Completed, key "<subjectId>/<lessonNo>"
  onboarded: boolean; // the first-run course/subject choice has been made
  cards: Record<string, CardState>; // flashcard schedule, key "<subjectId>/<lessonNo>#<questionId>"
};
export type CardState = { box: number; due: number };

const KEY = 'icse-refresher-state-v1';
const empty: AppState = { loaded: false, bookmarks: [], papers: {}, games: {}, days: [], answered: 0, correct: 0, course: null, chosen: [], done: {}, onboarded: false, cards: {} };

let state: AppState = empty;
const listeners = new Set<() => void>();

function emit(next: AppState) {
  state = next;
  listeners.forEach((l) => l());
  const { loaded, ...rest } = next;
  AsyncStorage.setItem(KEY, JSON.stringify(rest)).catch(() => {});
}

export async function loadStore(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const saved = raw ? JSON.parse(raw) : {};
    const chosen: string[] = saved.chosen || [];
    // Anyone who already picked subjects in Settings skips the welcome page.
    state = { ...empty, ...saved, onboarded: saved.onboarded ?? (chosen.length > 0), loaded: true };
  } catch {
    state = { ...empty, loaded: true };
  }
  listeners.forEach((l) => l());
}

export function useAppState(): AppState {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; },
    () => state
  );
}

export function today(): string {
  const d = new Date();
  const p = (n: number) => (n < 10 ? '0' + n : String(n));
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

function withDay(days: string[]): string[] {
  const t = today();
  return days.indexOf(t) >= 0 ? days : [...days, t].slice(-400);
}

/** Consecutive days with activity, counting back from today (or yesterday if today has none yet). */
export function streakOf(days: string[]): number {
  const set = new Set(days);
  const d = new Date();
  const p = (n: number) => (n < 10 ? '0' + n : String(n));
  const fmt = (x: Date) => x.getFullYear() + '-' + p(x.getMonth() + 1) + '-' + p(x.getDate());
  if (!set.has(fmt(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(fmt(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function isBookmarked(id: string): boolean {
  return state.bookmarks.some((b) => b.id === id);
}

export function toggleBookmark(b: Omit<Bookmark, 'at'>) {
  const has = state.bookmarks.some((x) => x.id === b.id);
  emit({
    ...state,
    bookmarks: has ? state.bookmarks.filter((x) => x.id !== b.id) : [{ ...b, at: Date.now() }, ...state.bookmarks]
  });
}

/** A choice question was answered. */
export function recordAnswer(firstTry: boolean) {
  emit({ ...state, answered: state.answered + 1, correct: state.correct + (firstTry ? 1 : 0), days: withDay(state.days) });
}

export function recordPaperComplete(key: string, right: number, total: number) {
  if (!total) return;
  const pct = Math.round((right / total) * 100);
  const old = state.papers[key];
  emit({
    ...state,
    papers: {
      ...state.papers,
      [key]: { completed: (old ? old.completed : 0) + 1, best: Math.max(old ? old.best : 0, pct), last: pct, at: Date.now() }
    },
    days: withDay(state.days)
  });
}

export function setCourse(course: string | null) {
  emit({ ...state, course, chosen: course === state.course ? state.chosen : [] });
}

export function toggleChosen(subjectId: string) {
  const has = state.chosen.indexOf(subjectId) >= 0;
  emit({ ...state, chosen: has ? state.chosen.filter((x) => x !== subjectId) : [...state.chosen, subjectId] });
}

export function toggleDone(key: string) {
  const done = { ...state.done };
  const on = !done[key];
  if (on) done[key] = true;
  else delete done[key];
  emit({ ...state, done, days: on ? withDay(state.days) : state.days });
}

export function finishOnboarding() {
  emit({ ...state, onboarded: true });
}

// Leitner boxes: a card moves up a box each time it is known and goes back to box 1 when missed.
const GAP_DAYS = [0, 1, 3, 7, 14, 30];
const DAY = 86400000;

/** Cards whose review date has come (stored cards only; cards never seen are new). */
export function isDue(c: CardState, now = Date.now()): boolean {
  return c.due <= now;
}

export function reviewCard(id: string, known: boolean) {
  const old = state.cards[id];
  const box = known ? Math.min(5, (old ? old.box : 0) + 1) : 1;
  const due = known ? Date.now() + GAP_DAYS[box] * DAY : Date.now();
  emit({ ...state, cards: { ...state.cards, [id]: { box, due } }, days: withDay(state.days) });
}

export function recordGame(game: string, won: boolean) {
  const old = state.games[game] || { plays: 0, wins: 0 };
  emit({
    ...state,
    games: { ...state.games, [game]: { plays: old.plays + 1, wins: old.wins + (won ? 1 : 0) } },
    days: withDay(state.days)
  });
}
