// Turns a lesson's practice paper into material for the word games. Pure functions (no React) so they can be
// tested in Node.

import { needsOptions } from './material';

export type Pair = { word: string; units: string[]; clue: string };
export type Fact = { q: string; correct: string; wrong: string[] };
export type Pool = { pairs: Pair[]; facts: Fact[] };

// Combining marks (vowel signs, viramas, ZWJ/ZWNJ...) that stay with the letter before them.
const MARKS: [number, number][] = [
  [0x0300, 0x036f], [0x0900, 0x0903], [0x093a, 0x094f], [0x0951, 0x0957], [0x0962, 0x0963],
  [0x0d00, 0x0d03], [0x0d3b, 0x0d3c], [0x0d3e, 0x0d4d], [0x0d57, 0x0d57], [0x0d62, 0x0d63], [0x200c, 0x200d]
];
const VIRAMAS = [0x094d, 0x0d4d];

function isMark(ch: string): boolean {
  const c = ch.codePointAt(0) as number;
  return MARKS.some((r) => c >= r[0] && c <= r[1]);
}

/** Splits a word into the "letters" a player types: a base letter with its marks, and conjuncts kept together. */
export function unitsOf(text: string): string[] {
  const cps = Array.from(text);
  const out: string[] = [];
  let i = 0;
  while (i < cps.length) {
    let u = cps[i++];
    while (i < cps.length && isMark(cps[i])) {
      const mark = cps[i++];
      u += mark;
      const virama = VIRAMAS.indexOf(mark.codePointAt(0) as number) >= 0;
      if (virama && i < cps.length && cps[i] !== ' ' && !isMark(cps[i])) u += cps[i++];
    }
    out.push(u);
  }
  return out;
}

const NOT_LETTER = /[\d.,;:()[\]{}+=*/\\^_<>°%±√→×—–'"“”‘’?!&|#@$~`-]/;

function cleanAnswer(s: string): string {
  return s.trim().replace(/[.\s]+$/, '').replace(/^\((.*)\)$/, '$1').trim();
}

/** A one- or two-word answer made only of letters; null when it cannot be a game word. */
function asWord(raw: string, maxWords: number, minUnits: number, maxUnits: number): { word: string; units: string[] } | null {
  const s = cleanAnswer(raw);
  if (!s || NOT_LETTER.test(s)) return null;
  const words = s.split(/\s+/);
  if (words.length > maxWords) return null;
  const word = words.join(' ').toUpperCase();
  const units = unitsOf(word);
  const n = units.filter((u) => u !== ' ').length;
  if (n < minUnits || n > maxUnits) return null;
  return { word, units };
}

function clueText(q: string): string {
  return q.replace(/^\(‘[^’]*’\)\s*/, '').replace(/^\([a-z0-9]{1,3}\)\s*/i, '').replace(/\s*[—–-]\s*$/, '').replace(/\s+/g, ' ').trim();
}

/** Crossword words are single words; hangman may use two-word answers. */
export function buildPool(paper: any, twoWords: boolean): Pool {
  const pairs: Pair[] = [];
  const facts: Fact[] = [];
  const seen = new Set<string>();

  function addPair(answer: string, clue: string) {
    const w = asWord(answer, twoWords ? 2 : 1, 3, twoWords ? 16 : 12);
    const c = clueText(clue);
    if (!w || !c || c.length > 150 || seen.has(w.word)) return;
    // Do not give the answer away in the clue.
    if (c.toUpperCase().indexOf(w.word) >= 0) return;
    seen.add(w.word);
    pairs.push({ word: w.word, units: w.units, clue: c });
  }

  const sections: any[] = (paper && paper.sections) || [];
  sections.forEach((sec) => {
    const matchRights: string[] = (sec.questions || []).filter((q: any) => q.type === 'match').map((q: any) => q.right);
    (sec.questions || []).forEach((q: any) => {
      if (q.type === 'mcq' && q.options && q.answer) {
        const idx = 'ABCDEFGH'.indexOf(q.answer);
        const correct = q.options[idx];
        if (correct === undefined) return;
        if (!needsOptions(q.q)) addPair(String(correct), q.q);
        const wrong = q.options.filter((_: any, i: number) => i !== idx).map(String);
        if (wrong.length >= 2 && String(q.q).length <= 220) facts.push({ q: clueText(q.q), correct: String(correct), wrong });
      } else if (q.type === 'match') {
        addPair(String(q.right), 'Match: ' + q.left);
        const wrong = matchRights.filter((r) => r !== q.right);
        if (wrong.length >= 2) facts.push({ q: String(q.left), correct: String(q.right), wrong });
      } else if (typeof q.answer === 'string' && q.answer.length <= 40 && q.q) {
        addPair(q.answer, q.q);
      }
    });
  });
  addCloze(paper, pairs, seen);

  // A lesson with few multiple-choice questions still gets "odd man out" rounds from its clue/word pairs.
  if (facts.length < 6 && pairs.length >= 4) {
    pairs.forEach((p) => {
      const wrong = pairs.filter((o) => o.word !== p.word).map((o) => o.word);
      if (wrong.length >= 3) facts.push({ q: p.clue, correct: p.word, wrong });
    });
  }
  return { pairs, facts };
}

const STOP = new Set(('about above after again against along also always among another because before being below between ' +
  'both cannot could does doing during each either every first further given gives have having here however into itself ' +
  'might more most much must neither never none only other others otherwise over same several shall should since some ' +
  'such than that their them then there these they this those though through thus under until upon used uses using ' +
  'very were what when where whether which while whose will with within without would your you the and for are was ' +
  'can has had its not but all any one two three four five six seven eight nine ten per via called known called ' +
  'example examples state states stated write written following given find calculate explain describe define ' +
  'answer question questions marks mark which words word number numbers value values true false').split(' '));

function sentencesOf(text: string): string[] {
  return (text.match(/[^.!?\n]+[.!?]?/g) || []).map((x) => x.replace(/\s+/g, ' ').trim().replace(/^\([a-z0-9]{1,3}\)\s*/i, '')).filter((x) => x.length >= 35 && x.length <= 170);
}

function isLatin(text: string): boolean {
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  const indic = (text.match(/[ऀ-෿]/g) || []).length;
  return latin > 0 && indic < latin * 0.1;
}

/** Fill-in-the-blank clues: a sentence from an answer or summary with a key term blanked out. Key terms are words
 *  that the lesson's own questions also use, so they are the ideas the lesson is about. */
function addCloze(paper: any, pairs: Pair[], seen: Set<string>) {
  const questions: string[] = [];
  const sources: string[] = [];
  ((paper && paper.sections) || []).forEach((sec: any) => {
    (sec.questions || []).forEach((q: any) => {
      if (q.q) questions.push(String(q.q));
      if (q.options) questions.push(q.options.join(' '));
      if (typeof q.answer === 'string' && q.answer.length > 35) sources.push(q.answer);
      if (q.or && typeof q.or.answer === 'string') sources.push(q.or.answer);
      if (typeof q.work === 'string') sources.push(q.work);
    });
  });
  if (paper && Array.isArray(paper.summaryText)) sources.push(...paper.summaryText);
  const qText = questions.join(' ');
  if (!isLatin(qText)) return;
  const keys = new Set<string>();
  (qText.toLowerCase().match(/[a-z]{5,12}/g) || []).forEach((w) => { if (!STOP.has(w)) keys.add(w); });

  const added = new Set<string>();
  sources.forEach((src) => {
    sentencesOf(src).forEach((sent) => {
      let best = '';
      (sent.match(/[A-Za-z]{5,12}/g) || []).forEach((w) => {
        const lw = w.toLowerCase();
        if (keys.has(lw) && !STOP.has(lw) && w.length > best.length) best = w;
      });
      if (!best) return;
      const re = new RegExp('\\b' + best + '\\b', 'gi');
      if ((sent.match(re) || []).length !== 1) return;
      const word = best.toUpperCase();
      if (seen.has(word) || added.has(word)) return;
      added.add(word);
      seen.add(word);
      pairs.push({ word, units: unitsOf(word), clue: sent.replace(re, '_____').replace(/[.!?]$/, '') });
    });
  });
}
