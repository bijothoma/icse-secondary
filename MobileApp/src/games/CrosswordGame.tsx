import React, { useMemo, useRef, useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { Btn, Crumbs, H1, Muted, Screen } from '../components/ui';
import { Keyboard, keyUnits } from '../components/Keyboard';
import { LessonMeta, Subject } from '../lib/data';
import { recordGame } from '../lib/store';
import { useTheme } from '../lib/theme';
import { shuffle } from '../lib/util';
import { Direction, generateCrossword, Placement, Puzzle } from './crossword';
import { BackToGames, gameCrumbs, lessonPool, ResultBox } from './common';

const WORDS_PER_PUZZLE = 14;
const MIN_WORDS = 4;

export function CrosswordGame({ subject, lesson }: { subject: Subject; lesson: LessonMeta }) {
  const [round, setRound] = useState(0);
  const puzzle = useMemo(() => {
    const pool = lessonPool(subject, lesson, false).pairs;
    // Long answers rarely cross, so try several random picks and keep the fullest grid.
    let best: Puzzle | null = null;
    for (let tries = 0; tries < 8; tries++) {
      const p = generateCrossword(shuffle(pool).slice(0, WORDS_PER_PUZZLE));
      if (!best || p.placements.length > best.placements.length) best = p;
      if (best.placements.length >= 8) break;
    }
    return best as Puzzle;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subject, lesson, round]);
  const pool = lessonPool(subject, lesson, false).pairs;

  if (pool.length < MIN_WORDS || puzzle.placements.length < 3) {
    return (
      <Screen>
        <Crumbs items={gameCrumbs(subject, lesson, 'Crossword')} />
        <H1>Crossword</H1>
        <Muted>Your completed lessons do not have enough words to build a crossword yet.</Muted>
        <BackToGames subject={subject} lesson={lesson} />
      </Screen>
    );
  }
  return <Board key={round} subject={subject} lesson={lesson} puzzle={puzzle} decoys={pool.map((p) => p.units)} onAgain={() => setRound(round + 1)} />;
}

type Sel = { row: number; col: number; direction: Direction };

function Board({ subject, lesson, puzzle, decoys, onAgain }: {
  subject: Subject; lesson: LessonMeta; puzzle: Puzzle; decoys: string[][]; onAgain: () => void;
}) {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const cell = Math.max(24, Math.min(36, Math.floor((width - 32) / Math.max(1, puzzle.width))));
  const [answers, setAnswers] = useState<(string | null)[][]>(() => puzzle.grid.map((r) => r.map(() => null)));
  const [sel, setSel] = useState<Sel | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [solved, setSolved] = useState(false);
  const [hints, setHints] = useState(0);
  const reported = useRef(false);

  const numberAt = useMemo(() => {
    const m = new Map<string, number>();
    puzzle.placements.forEach((p) => m.set(p.row + ',' + p.col, p.number));
    return m;
  }, [puzzle]);

  const keys = useMemo(() => {
    const needed: string[] = [];
    puzzle.grid.forEach((r) => r.forEach((u) => { if (u) needed.push(u); }));
    return keyUnits(needed, shuffle(decoys), 20);
  }, [puzzle, decoys]);

  function at(row: number, col: number): Placement[] {
    return puzzle.placements.filter((p) =>
      p.direction === 'across'
        ? p.row === row && col >= p.col && col < p.col + p.units.length
        : p.col === col && row >= p.row && row < p.row + p.units.length
    );
  }
  const active = sel ? at(sel.row, sel.col).find((p) => p.direction === sel.direction) || null : null;

  function press(row: number, col: number) {
    if (!puzzle.grid[row][col] || revealed) return;
    const here = at(row, col);
    if (sel && sel.row === row && sel.col === col && here.length > 1) {
      const other = here.find((p) => p.direction !== sel.direction);
      if (other) { setSel({ row, col, direction: other.direction }); return; }
    }
    const pref = here.find((p) => p.direction === 'across') || here[0];
    if (pref) setSel({ row, col, direction: pref.direction });
  }

  function isSolved(g: (string | null)[][]) {
    return puzzle.grid.every((r, ri) => r.every((u, ci) => !u || g[ri][ci] === u));
  }

  function finish(g: (string | null)[][]) {
    if (!reported.current && isSolved(g)) {
      reported.current = true;
      setSolved(true);
      recordGame('crossword', true);
    }
  }

  function type(u: string) {
    if (!sel || solved || revealed) return;
    const next = answers.map((r) => [...r]);
    next[sel.row][sel.col] = u;
    setAnswers(next);
    if (active) {
      const off = active.direction === 'across' ? sel.col - active.col : sel.row - active.row;
      if (off + 1 < active.units.length) {
        setSel({ row: active.direction === 'down' ? sel.row + 1 : sel.row, col: active.direction === 'across' ? sel.col + 1 : sel.col, direction: sel.direction });
      }
    }
    finish(next);
  }

  function erase() {
    if (!sel || solved || revealed) return;
    const next = answers.map((r) => [...r]);
    if (next[sel.row][sel.col]) {
      next[sel.row][sel.col] = null;
    } else if (active) {
      const off = active.direction === 'across' ? sel.col - active.col : sel.row - active.row;
      if (off > 0) {
        const pr = active.direction === 'down' ? sel.row - 1 : sel.row;
        const pc = active.direction === 'across' ? sel.col - 1 : sel.col;
        next[pr][pc] = null;
        setSel({ row: pr, col: pc, direction: sel.direction });
      }
    }
    setAnswers(next);
  }

  function hint() {
    if (!sel || !puzzle.grid[sel.row][sel.col] || solved || revealed) return;
    setHints(hints + 1);
    const next = answers.map((r) => [...r]);
    next[sel.row][sel.col] = puzzle.grid[sel.row][sel.col];
    setAnswers(next);
    finish(next);
  }

  function showAnswer() {
    reported.current = true;
    recordGame('crossword', false);
    setAnswers(puzzle.grid.map((r) => [...r]));
    setRevealed(true);
  }

  // A word that is completely and correctly filled in turns green on its own.
  const good = useMemo(() => {
    const s = new Set<string>();
    puzzle.placements.forEach((p) => {
      const cells = p.units.map((_, i) => ({ r: p.direction === 'down' ? p.row + i : p.row, c: p.direction === 'across' ? p.col + i : p.col }));
      if (cells.every((x, i) => answers[x.r][x.c] === p.units[i])) cells.forEach((x) => s.add(x.r + ',' + x.c));
    });
    return s;
  }, [answers, puzzle]);

  const across = puzzle.placements.filter((p) => p.direction === 'across');
  const down = puzzle.placements.filter((p) => p.direction === 'down');
  const clueLine = (p: Placement) => (
    <Text key={p.number + p.direction} style={{ color: active === p ? t.accent : t.text, fontSize: 15, lineHeight: 22, marginTop: 4, fontWeight: active === p ? '700' : '400' }}>
      {p.number + '. ' + p.clue}
    </Text>
  );

  return (
    <Screen>
      <Crumbs items={gameCrumbs(subject, lesson, 'Crossword')} />
      <View style={{ padding: 12, borderRadius: 10, backgroundColor: t.accentSoft, minHeight: 56, justifyContent: 'center' }}>
        <Text style={{ color: t.text, fontSize: 16, lineHeight: 23 }}>
          {active ? active.number + ' ' + (active.direction === 'across' ? 'Across' : 'Down') + ': ' + active.clue : 'Tap a cell to begin'}
        </Text>
      </View>
      <Text style={{ color: t.muted, fontSize: 13, marginTop: 6 }}>Tap the same cell again to switch across / down</Text>

      <View style={{ alignSelf: 'center', marginTop: 10 }}>
        {puzzle.grid.map((row, r) => (
          <View key={r} style={{ flexDirection: 'row' }}>
            {row.map((u, c) => {
              if (!u) return <View key={c} style={{ width: cell, height: cell }} />;
              const inWord = !!active && (active.direction === 'across'
                ? active.row === r && c >= active.col && c < active.col + active.units.length
                : active.col === c && r >= active.row && r < active.row + active.units.length);
              const selected = !!sel && sel.row === r && sel.col === c;
              const n = numberAt.get(r + ',' + c);
              return (
                <Pressable
                  key={c}
                  onPress={() => press(r, c)}
                  style={{
                    width: cell, height: cell, borderWidth: 1, borderColor: t.text,
                    backgroundColor: selected ? t.accentSoft : inWord ? t.yearSoft : t.card
                  }}
                >
                  {n !== undefined ? <Text style={{ position: 'absolute', top: 0, left: 2, fontSize: 9, color: t.muted }}>{n}</Text> : null}
                  <Text style={{ flex: 1, textAlign: 'center', textAlignVertical: 'center', fontSize: cell > 28 ? 18 : 15, fontWeight: '700', color: good.has(r + ',' + c) ? t.good : t.text }}>
                    {answers[r][c] || ''}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      {solved ? (
        <ResultBox title="Crossword solved! 🎉" lines={[puzzle.placements.length + ' words' + (hints ? ', ' + hints + ' hint' + (hints > 1 ? 's' : '') : '') + '.']}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            <Btn primary title="New crossword" onPress={onAgain} />
            <BackToGames subject={subject} lesson={lesson} />
          </View>
        </ResultBox>
      ) : revealed ? (
        <ResultBox title="Answer revealed">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            <Btn primary title="New crossword" onPress={onAgain} />
            <BackToGames subject={subject} lesson={lesson} />
          </View>
        </ResultBox>
      ) : (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginVertical: 8 }}>
            <Btn title="Reveal letter" onPress={hint} />
            <Btn title="Show answer" onPress={showAnswer} />
          </View>
          <Keyboard units={keys} onKey={type} onBackspace={erase} />
        </>
      )}

      <Text style={{ color: t.text, fontSize: 18, fontWeight: '700', marginTop: 20 }}>Across</Text>
      {across.map(clueLine)}
      <Text style={{ color: t.text, fontSize: 18, fontWeight: '700', marginTop: 14 }}>Down</Text>
      {down.map(clueLine)}
    </Screen>
  );
}
