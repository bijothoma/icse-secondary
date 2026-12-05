import { registry } from './registry';

export type Json = any;

const cache: Record<string, Json> = {};

/** Loads a bundled data file by its web path, e.g. "data/malayalam/lesson-2.json". */
export function loadJSON(path: string): Json {
  if (!(path in cache)) {
    const load = registry[path];
    if (!load) throw new Error('Could not load ' + path);
    cache[path] = load();
  }
  return cache[path];
}

/** The bundled asset (image or PDF) for a web path. */
export function assetModule(path: string): number {
  const load = registry[path];
  if (!load) throw new Error('Missing file ' + path);
  return load();
}

export type Level = { id: string; name: string; label: string };
export type LessonMeta = {
  no: number; title: string; file: string; text?: string; summary?: string; tag?: string; button?: string;
};
export type Subject = {
  id: string; name: string; label?: string; level?: string; quotes?: string; quoteHeads?: string[];
  lessons: LessonMeta[]; downloads?: { title: string; file: string }[]; quoteMap?: Record<string, any>;
};

const root = loadJSON('data/subjects.json');
export const subjects: Subject[] = root.subjects;
export const levels: Level[] = root.levels || [{ id: 'secondary', name: 'Secondary', label: '10th' }];
