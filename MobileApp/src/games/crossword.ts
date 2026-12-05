// Greedy crossword layout (adapted from the Vocabulary app): places words so they intersect, with randomised
// retries. Cells hold one "unit" (a letter, or a letter with its marks for Malayalam/Hindi).
import { Pair } from '../lib/pool';
import { shuffle } from '../lib/util';

export type Direction = 'across' | 'down';
export type Placement = { word: string; units: string[]; clue: string; row: number; col: number; direction: Direction; number: number };
export type Puzzle = { width: number; height: number; grid: (string | null)[][]; placements: Placement[] };

type Working = { word: string; units: string[]; clue: string; row: number; col: number; direction: Direction };

const key = (r: number, c: number) => r + ',' + c;

function cellOf(p: Working, i: number) {
  return p.direction === 'across' ? { row: p.row, col: p.col + i } : { row: p.row + i, col: p.col };
}

function valid(cand: Working, grid: Map<string, string>, occupied: Set<string>): boolean {
  const len = cand.units.length;
  const before = cand.direction === 'across' ? key(cand.row, cand.col - 1) : key(cand.row - 1, cand.col);
  const after = cand.direction === 'across' ? key(cand.row, cand.col + len) : key(cand.row + len, cand.col);
  if (occupied.has(before) || occupied.has(after)) return false;
  let intersects = false;
  for (let i = 0; i < len; i++) {
    const { row, col } = cellOf(cand, i);
    const existing = grid.get(key(row, col));
    if (existing !== undefined) {
      if (existing !== cand.units[i]) return false;
      intersects = true;
    } else {
      const [n1, n2] = cand.direction === 'across' ? [key(row - 1, col), key(row + 1, col)] : [key(row, col - 1), key(row, col + 1)];
      if (occupied.has(n1) || occupied.has(n2)) return false;
    }
  }
  return intersects;
}

function commit(p: Working, grid: Map<string, string>, occupied: Set<string>) {
  for (let i = 0; i < p.units.length; i++) {
    const { row, col } = cellOf(p, i);
    grid.set(key(row, col), p.units[i]);
    occupied.add(key(row, col));
  }
}

function bounds(ps: Working[]) {
  const last = (p: Working) => (p.direction === 'across' ? { r: p.row, c: p.col + p.units.length - 1 } : { r: p.row + p.units.length - 1, c: p.col });
  return {
    minCol: Math.min(...ps.map((p) => p.col)), maxCol: Math.max(...ps.map((p) => last(p).c)),
    minRow: Math.min(...ps.map((p) => p.row)), maxRow: Math.max(...ps.map((p) => last(p).r))
  };
}

function attempt(order: Pair[], maxDim: number): Working[] {
  const grid = new Map<string, string>();
  const occupied = new Set<string>();
  const first: Working = { ...order[0], row: 0, col: 0, direction: 'across' };
  commit(first, grid, occupied);
  const placed: Working[] = [first];
  for (const entry of order.slice(1)) {
    let best: { p: Working; score: number } | null = null;
    for (const already of placed) {
      for (let i = 0; i < entry.units.length; i++) {
        for (let j = 0; j < already.units.length; j++) {
          if (entry.units[i] !== already.units[j]) continue;
          const direction: Direction = already.direction === 'across' ? 'down' : 'across';
          const anchor = cellOf(already, j);
          const cand: Working = {
            ...entry, direction,
            row: direction === 'down' ? anchor.row - i : anchor.row,
            col: direction === 'across' ? anchor.col - i : anchor.col
          };
          if (!valid(cand, grid, occupied)) continue;
          const b = bounds([...placed, cand]);
          if (b.maxCol - b.minCol + 1 > maxDim || b.maxRow - b.minRow + 1 > maxDim) continue;
          let score = 0;
          for (let k = 0; k < cand.units.length; k++) {
            const { row, col } = cellOf(cand, k);
            if (grid.has(key(row, col))) score++;
          }
          if (!best || score > best.score) best = { p: cand, score };
        }
      }
    }
    if (best) {
      commit(best.p, grid, occupied);
      placed.push(best.p);
    }
  }
  return placed;
}

export function generateCrossword(words: Pair[], maxDim = 11): Puzzle {
  if (words.length === 0) return { width: 0, height: 0, grid: [], placements: [] };
  let best: Working[] = [];
  for (let n = 0; n < 24; n++) {
    const [longest, ...rest] = [...words].sort((a, b) => b.units.length - a.units.length);
    const result = attempt(n === 0 ? [longest, ...rest] : [longest, ...shuffle(rest)], maxDim);
    if (result.length > best.length) best = result;
    if (best.length === words.length) break;
  }
  const b = bounds(best);
  const height = b.maxRow - b.minRow + 1;
  const width = b.maxCol - b.minCol + 1;
  const grid: (string | null)[][] = Array.from({ length: height }, () => Array(width).fill(null));
  const norm = best.map((p) => ({ ...p, row: p.row - b.minRow, col: p.col - b.minCol }));
  norm.forEach((p) => p.units.forEach((u, i) => { const c = cellOf(p, i); grid[c.row][c.col] = u; }));

  // Standard numbering: reading order, a cell starting an across and/or down word gets the next number.
  const numberAt = new Map<string, number>();
  let next = 1;
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      if (!grid[r][c]) continue;
      const across = (c === 0 || !grid[r][c - 1]) && c + 1 < width && !!grid[r][c + 1];
      const down = (r === 0 || !grid[r - 1][c]) && r + 1 < height && !!grid[r + 1][c];
      if (across || down) numberAt.set(key(r, c), next++);
    }
  }
  const placements: Placement[] = norm
    .map((p) => ({ ...p, number: numberAt.get(key(p.row, p.col)) || 0 }))
    .sort((a, b2) => a.number - b2.number);
  return { width, height, grid, placements };
}
