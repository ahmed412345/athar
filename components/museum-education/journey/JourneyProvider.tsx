"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { HeadKind, JarMaterial } from "../data/canopic";

const STORAGE_KEY = "museum-education-journey-v1";

export type JarDesign = {
  head: HeadKind;
  material: JarMaterial;
  accent: string;
  owner: string;
};

export type JourneyState = {
  visited: { mummification: boolean; canopic: boolean };
  stagesViewed: number[];
  orderSolved: boolean;
  jarsInspected: HeadKind[];
  matchSolved: boolean;
  jarDesign: JarDesign | null;
  quizScore: number | null;
};

const EMPTY: JourneyState = {
  visited: { mummification: false, canopic: false },
  stagesViewed: [],
  orderSolved: false,
  jarsInspected: [],
  matchSolved: false,
  jarDesign: null,
  quizScore: null,
};

export type ActivityId = "stages" | "order" | "jars" | "match" | "design" | "quiz";

export const ACTIVITIES: { id: ActivityId; chapter: 1 | 2; label: string; labelEn: string }[] = [
  { id: "stages", chapter: 1, label: "استكشاف مراحل التحنيط السبع", labelEn: "Explore all seven mummification stages" },
  { id: "order", chapter: 1, label: "ترتيب المراحل بالتسلسل الصحيح", labelEn: "Order the stages in the right sequence" },
  { id: "jars", chapter: 2, label: "فحص الأواني الأربعة", labelEn: "Inspect all four canopic jars" },
  { id: "match", chapter: 2, label: "مطابقة كل إناء بعضوه", labelEn: "Match each jar to its organ" },
  { id: "design", chapter: 2, label: "تصميم إنائك الخاص", labelEn: "Design your own canopic jar" },
  { id: "quiz", chapter: 2, label: "اختبار المعرفة النهائي", labelEn: "Complete the final knowledge check" },
];

type Ctx = {
  state: JourneyState;
  ready: boolean;
  done: Record<ActivityId, boolean>;
  chapterDone: { 1: number; 2: number };
  chapterTotal: { 1: number; 2: number };
  totalDone: number;
  update: (fn: (s: JourneyState) => JourneyState) => void;
  reset: () => void;
};

const JourneyContext = createContext<Ctx | null>(null);

function load(): JourneyState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    return { ...EMPTY, ...JSON.parse(raw) };
  } catch {
    return EMPTY;
  }
}

export function JourneyProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<JourneyState>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(load());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable — progress lives in memory only */
    }
  }, [state, ready]);

  const update = useCallback((fn: (s: JourneyState) => JourneyState) => setState((s) => fn(s)), []);
  const reset = useCallback(() => setState(EMPTY), []);

  const value = useMemo<Ctx>(() => {
    const done: Record<ActivityId, boolean> = {
      stages: state.stagesViewed.length >= 7,
      order: state.orderSolved,
      jars: state.jarsInspected.length >= 4,
      match: state.matchSolved,
      design: state.jarDesign !== null,
      quiz: state.quizScore !== null,
    };
    const chapterDone = { 1: 0, 2: 0 } as { 1: number; 2: number };
    const chapterTotal = { 1: 0, 2: 0 } as { 1: number; 2: number };
    for (const a of ACTIVITIES) {
      chapterTotal[a.chapter] += 1;
      if (done[a.id]) chapterDone[a.chapter] += 1;
    }
    return {
      state,
      ready,
      done,
      chapterDone,
      chapterTotal,
      totalDone: chapterDone[1] + chapterDone[2],
      update,
      reset,
    };
  }, [state, ready, update, reset]);

  return <JourneyContext.Provider value={value}>{children}</JourneyContext.Provider>;
}

export function useJourney() {
  const ctx = useContext(JourneyContext);
  if (!ctx) throw new Error("useJourney must be used inside <JourneyProvider>");
  return ctx;
}

/** Marks a chapter as visited once the page mounts. */
export function useMarkVisited(chapter: "mummification" | "canopic") {
  const { update, ready } = useJourney();
  useEffect(() => {
    if (!ready) return;
    update((s) => (s.visited[chapter] ? s : { ...s, visited: { ...s.visited, [chapter]: true } }));
  }, [ready, chapter, update]);
}
