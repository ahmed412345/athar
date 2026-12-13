"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "eternal-gold-journey-v1";

export type GState = {
  name: string;
  usesSeen: string[];
  minesFound: string[];
  labDone: string[]; // rust, hammer, density
  guessed: boolean;
  partsSeen: string[];
  colored: boolean;
  cartouche: string;
  quizScore: number | null;
};

const EMPTY: GState = { name: "", usesSeen: [], minesFound: [], labDone: [], guessed: false, partsSeen: [], colored: false, cartouche: "", quizScore: null };

export type GActivity = "uses" | "mines" | "lab" | "guess" | "parts" | "color" | "cartouche" | "quiz";

export const G_ACTIVITIES: { id: GActivity; chapter: 1 | 2; label: string; labelEn: string }[] = [
  { id: "uses", chapter: 1, label: "استكشاف استخدامات الذهب الستة", labelEn: "Explore the six uses of gold" },
  { id: "mines", chapter: 1, label: "العثور على مناجم الذهب على الخريطة", labelEn: "Find the gold mines on the map" },
  { id: "lab", chapter: 1, label: "تجارب مختبر الذهب الثلاث", labelEn: "Complete the three gold lab experiments" },
  { id: "guess", chapter: 2, label: "تخمين صاحب القناع ومادته", labelEn: "Guess the mask's owner and material" },
  { id: "parts", chapter: 2, label: "فحص أجزاء القناع الستة", labelEn: "Inspect all six parts of the mask" },
  { id: "color", chapter: 2, label: "تلوين القناع", labelEn: "Color the golden mask" },
  { id: "cartouche", chapter: 2, label: "كتابة اسمك بالهيروغليفية", labelEn: "Write your name in hieroglyphs" },
  { id: "quiz", chapter: 2, label: "اختبار المواد الدراسية", labelEn: "Complete the cross-subject quiz" },
];

type Ctx = {
  state: GState;
  ready: boolean;
  done: Record<GActivity, boolean>;
  chapterDone: { 1: number; 2: number };
  chapterTotal: { 1: number; 2: number };
  totalDone: number;
  update: (fn: (s: GState) => GState) => void;
  reset: () => void;
};

const C = createContext<Ctx | null>(null);

export function GoldJourneyProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GState>(EMPTY);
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

  const update = useCallback((fn: (s: GState) => GState) => setState(fn), []);
  const reset = useCallback(() => setState((s) => ({ ...EMPTY, name: s.name })), []);

  const value = useMemo<Ctx>(() => {
    const done: Record<GActivity, boolean> = {
      uses: state.usesSeen.length >= 6,
      mines: state.minesFound.length >= 2,
      lab: state.labDone.length >= 3,
      guess: state.guessed,
      parts: state.partsSeen.length >= 6,
      color: state.colored,
      cartouche: state.cartouche.trim().length > 0,
      quiz: state.quizScore !== null,
    };
    const chapterDone = { 1: 0, 2: 0 } as { 1: number; 2: number };
    const chapterTotal = { 1: 0, 2: 0 } as { 1: number; 2: number };
    for (const a of G_ACTIVITIES) {
      chapterTotal[a.chapter]++;
      if (done[a.id]) chapterDone[a.chapter]++;
    }
    return { state, ready, done, chapterDone, chapterTotal, totalDone: chapterDone[1] + chapterDone[2], update, reset };
  }, [state, ready, update, reset]);

  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useGJourney() {
  const ctx = useContext(C);
  if (!ctx) throw new Error("useGJourney must be used inside <GoldJourneyProvider>");
  return ctx;
}

export const addOnce = <T,>(list: T[], item: T) => (list.includes(item) ? list : [...list, item]);
