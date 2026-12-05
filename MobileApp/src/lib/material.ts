// Study material for the flashcard, match, timeline and formula games, taken from a lesson's practice paper and
// summary. Pure functions (no React, no imports) so they can be tested in Node.

export type Card = { id: string; front: string; back: string; kind?: 'formula' };
export type MatchPair = { left: string; right: string };
export type TimelineEvent = { year: number; text: string; masked: string };
export type FormulaItem = { formula: string; tiles: string[]; hint: string };

function tidy(s: string): string {
  return String(s).replace(/\s+/g, ' ').trim();
}

/** Question text without the "(‘term’)" or "(a)" lead-ins used in the papers. */
export function clueText(q: string): string {
  return tidy(String(q).replace(/^\(‘[^’]*’\)\s*/, '').replace(/^\([a-z0-9]{1,3}\)\s*/i, '').replace(/\s*[—–-]\s*$/, ' …'));
}

/** True for a multiple-choice stem that only makes sense next to its options ("Which of the following…", "…NOT…"). */
export function needsOptions(stem: string): boolean {
  return /^s*(([a-z0-9]{1,3})s*)?which|following|these|above|below|statements?|correct|incorrect|not|except|false|true|both|none of/i.test(String(stem));
}

/** Question → answer cards for spaced repetition. Choice-dependent questions carry their options on the front. */
export function buildCards(paper: any): Card[] {
  const out: Card[] = [];
  ((paper && paper.sections) || []).forEach((sec: any) => {
    (sec.questions || []).forEach((q: any) => {
      if (q.image) return;
      let front = '';
      let back = '';
      if (q.type === 'mcq' && q.options && q.answer) {
        const correct = q.options['ABCDEFGH'.indexOf(q.answer)];
        if (correct === undefined || !q.q) return;
        front = clueText(q.q);
        const listed = needsOptions(q.q);
        if (listed) front += '\n\n' + q.options.map((o: any, i: number) => 'ABCDEFGH'[i] + '. ' + tidy(o)).join('\n');
        back = (listed ? q.answer + '. ' : '') + String(correct) + (typeof q.work === 'string' && q.work.length < 320 ? '\n\n' + q.work : '');
      } else if (q.type === 'match') {
        front = tidy(q.left);
        back = tidy(q.right);
      } else if (typeof q.answer === 'string' && q.q) {
        front = clueText(q.q);
        back = q.answer.length > 520 ? q.answer.slice(0, 500).replace(/\s+\S*$/, '') + ' …' : q.answer;
      }
      if (front && back) out.push({ id: String(q.id), front, back });
    });
  });
  return out;
}

/** Formula flashcards from a subject's formulas.json: "The area of a circle" on the front, "A = πr²" on the back. */
export function buildFormulaCards(bank: any, lessonNo: number): Card[] {
  const items: any[] = (bank && Array.isArray(bank.items) ? bank.items : []).filter((x: any) => x.lesson === lessonNo);
  return items.map((x, i) => ({
    id: 'f' + i,
    kind: 'formula' as const,
    front: tidy(x.q),
    back: String(x.a) + (x.n ? '\n\n' + tidy(x.n) : '')
  }));
}

/** Short term ↔ answer pairs for the matching game. */
export function buildMatchPairs(paper: any): MatchPair[] {
  const out: MatchPair[] = [];
  const seenL = new Set<string>();
  const seenR = new Set<string>();
  function add(left: string, right: string) {
    const l = clueText(left);
    const r = tidy(right).replace(/[.\s]+$/, '');
    if (!l || !r || l.length > 90 || r.length > 40 || l === r) return;
    if (/^[−-]?\d[\d.,\s×x^⁰-⁹/]*[A-Za-z%°/²³·Ωμ ]{0,12}$/.test(r)) return; // a bare number: nothing to tell it apart
    if (seenL.has(l) || seenR.has(r)) return; // two pairs with the same answer could not be told apart
    seenL.add(l);
    seenR.add(r);
    out.push({ left: l, right: r });
  }
  ((paper && paper.sections) || []).forEach((sec: any) => {
    (sec.questions || []).forEach((q: any) => {
      if (q.image) return;
      if (q.type === 'match') add(String(q.left), String(q.right));
      else if (q.type === 'mcq' && q.options && q.answer) {
        const correct = q.options['ABCDEFGH'.indexOf(q.answer)];
        if (correct !== undefined && q.q && !needsOptions(q.q)) add(q.q, String(correct));
      } else if (typeof q.answer === 'string' && q.q) add(q.q, q.answer);
    });
  });
  return out;
}

function sentencesOf(text: string): string[] {
  return (text.match(/[^.!?\n]+(?:\.\d+[^.!?\n]*)*[.!?]?/g) || []).map((x) => x.trim());
}

/** Every piece of running English text in a lesson: summary paragraphs plus written answers and worked solutions. */
export function lessonTexts(paper: any, summary: any): string[] {
  const out: string[] = [];
  if (summary && Array.isArray(summary.blocks)) {
    summary.blocks.forEach((b: any) => {
      if (b.type !== 'para') return;
      out.push((b.parts || []).filter((p: any) => p[0] === 'tx' || p[0] === 'en').map((p: any) => p[1]).join(' '));
    });
  }
  ((paper && paper.sections) || []).forEach((sec: any) => {
    (sec.questions || []).forEach((q: any) => {
      if (typeof q.answer === 'string' && q.answer.length > 20) out.push(q.answer);
      if (q.or && typeof q.or.answer === 'string') out.push(q.or.answer);
      if (typeof q.work === 'string') out.push(q.work);
    });
  });
  return out;
}

const YEAR = /(?<![\d.,])(1[4-9][0-9]{2}|20[0-2][0-9])(?![\d,s]|\.\d)/g;

/** Sentences that carry exactly one year, with one event per year. */
export function buildEvents(texts: string[]): TimelineEvent[] {
  const byYear = new Map<number, TimelineEvent>();
  texts.forEach((t) => {
    sentencesOf(t).forEach((raw) => {
      const s = tidy(raw).replace(/^\([a-z0-9]{1,3}\)\s*/i, '');
      if (s.length < 30 || s.length > 190 || !/^[A-Z]/.test(s) || s.indexOf('?') >= 0 || /[=₹]|\bRs\b/.test(s)) return;
      const years = s.match(YEAR);
      if (!years || new Set(years).size !== 1) return;
      const year = Number(years[0]);
      if (byYear.has(year)) return;
      const masked = s.replace(new RegExp(years[0] + '(\\s?[–-]\\s?\\d{2,4})?', 'g'), '____');
      byYear.set(year, { year, text: s.replace(/[.!?]$/, ''), masked: masked.replace(/[.!?]$/, '') });
    });
  });
  return Array.from(byYear.values()).sort((a, b) => a.year - b.year);
}

const SYMBOL_START = 'A-Za-zΔηλμσρθφωαβγΩΣπτε';

const TILE = /sin|cos|tan|cot|sec|log|ln|exp|pOH|pH|pK|Δ[A-Za-z]|[A-Za-zΑ-Ωα-ω](?:_\{?[A-Za-z0-9]+\}?|[₀-₉⁰-⁹²³¹′]+)*|\d+|\S/g;

/** Splits a formula into the tiles to be reordered: symbols with their subscripts, numbers and operators. */
export function tilesOf(formula: string): string[] {
  return formula.replace(/\s+/g, '').match(TILE) || [];
}

function balanced(s: string): boolean {
  let d = 0;
  for (const ch of s) {
    if (ch === '(' || ch === '[') d++;
    if (ch === ')' || ch === ']') d--;
    if (d < 0) return false;
  }
  return d === 0;
}

const FORMULA = new RegExp(
  '([' + SYMBOL_START + '][A-Za-zΔ₀-₉⁰-⁹_′\'0-9]{0,6}\\s?=\\s?[^,;]{3,42}?)' +
  '(?=$|[,;]|\\s(?:where|and|so|if|for|because|which|when|gives|is|with|but|then|at)\\b|\\.\\s|\\.$)'
);

/** Equations such as "e = −L dI/dt" that are written in the text with symbols on both sides. */
export function buildFormulas(texts: string[]): FormulaItem[] {
  const out: FormulaItem[] = [];
  const seen = new Set<string>();
  texts.forEach((t) => {
    sentencesOf(t).forEach((raw) => {
      const s = tidy(raw);
      const m = s.match(FORMULA);
      if (!m) return;
      const formula = m[1].replace(/[.\s]+$/, '').replace(/\s*\([a-z ]{3,12}\)$/, '');
      const eq = formula.indexOf('=');
      const lhs = formula.slice(0, eq).trim();
      const rhs = formula.slice(eq + 1).trim();
      if (!balanced(formula) || /[≈:<>≤≥⇒→]/.test(formula)) return;
      if (/\d{2,}|\d\.\d/.test(rhs)) return; // a worked number, not a formula
      if (/^[−-]?\d+\s*[A-Za-zΩ°%]{0,3}$/.test(rhs)) return;
      if (/^[a-z]{3,}$/.test(lhs)) return; // a word, not a symbol
      if (!new RegExp('[' + SYMBOL_START + ']').test(rhs)) return;
      if (/[a-z]{4,}/.test(rhs.replace(/\b(sin|cos|tan|log|exp|sec|cot)\b/g, ''))) return; // prose, not symbols
      if (lhs.length > 8 || seen.has(formula)) return;
      const tiles = tilesOf(formula);
      if (tiles.slice(tiles.indexOf('=') + 1).filter((x) => /^[A-Za-zΑ-Ωα-ω]/.test(x)).length < 2) return;
      if (tiles.length < 4 || tiles.length > 12) return;
      seen.add(formula);
      const hint = s.replace(formula, '_____').replace(/[.!?]$/, '');
      if (hint.replace('_____', '').replace(/\([a-z]\)/gi, '').trim().length < 18) return; // nothing to tell which formula it is
      out.push({ formula, tiles, hint });
    });
  });
  return out;
}
