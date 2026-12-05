import React, { createContext, useContext, useMemo, useState } from 'react';

export type Score = { right: number; done: number; total: number };
type Ctx = { score: Score; setScore: (fn: (s: Score) => Score) => void };

const ScoreContext = createContext<Ctx>({ score: { right: 0, done: 0, total: 0 }, setScore: () => {} });

export function ScoreProvider({ children }: { children: React.ReactNode }) {
  const [score, set] = useState<Score>({ right: 0, done: 0, total: 0 });
  const value = useMemo(() => ({ score, setScore: (fn: (s: Score) => Score) => set(fn) }), [score]);
  return <ScoreContext.Provider value={value}>{children}</ScoreContext.Provider>;
}

export const useScore = () => useContext(ScoreContext);
