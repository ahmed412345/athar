"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { EraId } from "../data/eras";

const STORAGE_KEY = "prosthetics-journey-v1";

export type LimbDesign = {
  kind: "arm" | "leg";
  material: "carbon" | "titanium" | "wood";
  control: "body" | "myo" | "smart";
  accent: string;
  owner: string;
};

export type PState = {
  name: string;
  erasSeen: EraId[];
  sortSolved: boolean;
  orderSolved: boolean;
  gripsDone: string[];
  terrainsDone: string[];
  design: LimbDesign | null;
  quizScore: number | null;
};

const EMPTY: PState = {
  name: "",
  erasSeen: [],
  sortSolved: false,
  orderSolved: false,
  gripsDone: [],
  terrainsDone: [],
  design: null,
  quizScore: null,
};

export type PActivity = "eras" | "sort" | "order" | "grips" | "terrain" | "design" | "quiz";

export const P_ACTIVITIES: { id: PActivity; chapter: 1 | 2; label: string; labelEn: string }[] = [
  { id: "eras", chapter: 1, label: "زيارة محطات التحول السبع", labelEn: "Visit all 7 evolution milestones" },
  { id: "sort", chapter: 1, label: "تصنيف المواد: قديمًا وحديثًا", labelEn: "Sort materials: Past vs. Present" },
  { id: "order", chapter: 1, label: "ترتيب الاختراعات على خط الزمن", labelEn: "Order inventions on the timeline" },
  { id: "grips", chapter: 2, label: "تحريك اليد البيونية بإشارة العضلة", labelEn: "Control the bionic hand with EMG" },
  { id: "terrain", chapter: 2, label: "اختيار الطرف المناسب للبيئة", labelEn: "Match prostheses to environments" },
  { id: "design", chapter: 2, label: "تصميم طرفك الصناعي", labelEn: "Design your own prosthesis" },
  { id: "quiz", chapter: 2, label: "اختبار المعرفة", labelEn: "Knowledge quiz" },
];

type Ctx = {
  state: PState;
  ready: boolean;
  done: Record<PActivity, boolean>;
  chapterDone: { 1: number; 2: number };
  chapterTotal: { 1: number; 2: number };
  totalDone: number;
  update: (fn: (s: PState) => PState) => void;
  reset: () => void;
};

const C = createContext<Ctx | null>(null);

export function ProstheticsJourneyProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PState>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setState({ ...EMPTY, ...JSON.parse(raw) });
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable */
    }
  }, [state, ready]);

  const update = useCallback((fn: (s: PState) => PState) => setState(fn), []);
  const reset = useCallback(() => setState((s) => ({ ...EMPTY, name: s.name })), []);

  const value = useMemo<Ctx>(() => {
    const done: Record<PActivity, boolean> = {
      eras: state.erasSeen.length >= 7,
      sort: state.sortSolved,
      order: state.orderSolved,
      grips: state.gripsDone.length >= 3,
      terrain: state.terrainsDone.length >= 4,
      design: state.design !== null,
      quiz: state.quizScore !== null,
    };
    const chapterDone = { 1: 0, 2: 0 } as { 1: number; 2: number };
    const chapterTotal = { 1: 0, 2: 0 } as { 1: number; 2: number };
    for (const a of P_ACTIVITIES) {
      chapterTotal[a.chapter]++;
      if (done[a.id]) chapterDone[a.chapter]++;
    }
    return { state, ready, done, chapterDone, chapterTotal, totalDone: chapterDone[1] + chapterDone[2], update, reset };
  }, [state, ready, update, reset]);

  return <C.Provider value={value}>{children}</C.Provider>;
}

export function usePJourney() {
  const ctx = useContext(C);
  if (!ctx) throw new Error("usePJourney must be used inside <ProstheticsJourneyProvider>");
  return ctx;
}

/** Adds an item to a list field once. */
export function addOnce<T>(list: T[], item: T) {
  return list.includes(item) ? list : [...list, item];
}
