import type { LessonMeta, Subject } from './data';

/** The demo build (EXPO_PUBLIC_DEMO=1) keeps only the first two lessons of each subject active. */
export const DEMO = process.env.EXPO_PUBLIC_DEMO === '1';
export const DEMO_LESSONS = 2;

/** Lessons with their own number, in order; the full model papers carry a tag and are not counted. */
export function plainLessons(subject: Subject): LessonMeta[] {
  return subject.lessons.filter((l) => !l.tag);
}

/** True for a lesson or paper that the demo leaves inactive. */
export function isLocked(subject: Subject, lesson: LessonMeta): boolean {
  if (!DEMO) return false;
  return !!lesson.tag || plainLessons(subject).indexOf(lesson) >= DEMO_LESSONS;
}

/** The lessons a student can actually use: all of them in the full app, two per subject in the demo. */
export function activeLessons(subject: Subject): LessonMeta[] {
  return plainLessons(subject).filter((l) => !isLocked(subject, l));
}
