"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "ancient-animals-journey-v1";

export type Figure = { kind: "camel" | "donkey" | "ox"; load: "amphorae" | "sacks" | "plough" | "none"; clay: string; name: string };

export type AState = {
  name: string;
  animalsSeen: string[];
  jobsSolved: boolean;
  habitatsSolved: boolean;
  spotsSeen: string[];
  loadDone: boolean;
  caravanDone: boolean;
  figure: Figure | null;
  quizScore: number | null;
};

const EMPTY: AState = { name: "", animalsSeen: [], jobsSolved: false, habitatsSolved: false, spotsSeen: [], loadDone: false, caravanDone: false, figure: null, quizScore: null };

export type AActivity = "animals" | "jobs" | "habitats" | "look" | "load" | "caravan" | "workshop" | "quiz";

export const A_ACTIVITIES: { id: AActivity; chapter: 1 | 2; label: string; labelEn: string }[] = [
  { id: "animals", chapter: 1, label: "التعرف على الحيوانات العاملة الخمسة", labelEn: "Meet the five working animals" },
  { id: "jobs", chapter: 1, label: "مطابقة كل حيوان بعمله", labelEn: "Match each animal with its job" },
  { id: "habitats", chapter: 1, label: "تسكين الحيوانات في بيئاتها", labelEn: "Place each animal in its habitat" },
  { id: "look", chapter: 2, label: "التأمل في المقتني بخمسة أسئلة", labelEn: "Examine the figurine with five questions" },
  { id: "load", chapter: 2, label: "تحميل الجمل بالبضائع", labelEn: "Load the camel with trade goods" },
  { id: "caravan", chapter: 2, label: "قيادة القافلة من برنيكي إلى الإسكندرية", labelEn: "Lead the caravan from Berenike to Alexandria" },
  { id: "workshop", chapter: 2, label: "تشكيل تمثالك الفخاري", labelEn: "Sculpt your own terracotta figurine" },
  { id: "quiz", chapter: 2, label: "اختبار المواد الدراسية", labelEn: "Complete the cross-curricular quiz" },
];

type Ctx = {
  state: AState;
  ready: boolean;
  done: Record<AActivity, boolean>;
  chapterDone: { 1: number; 2: number };
  chapterTotal: { 1: number; 2: number };
  totalDone: number;
  update: (fn: (s: AState) => AState) => void;
  reset: () => void;
};

const C = createContext<Ctx | null>(null);

export function AnimalsJourneyProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AState>(EMPTY);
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

  const update = useCallback((fn: (s: AState) => AState) => setState(fn), []);
  const reset = useCallback(() => setState((s) => ({ ...EMPTY, name: s.name })), []);

  const value = useMemo<Ctx>(() => {
    const done: Record<AActivity, boolean> = {
      animals: state.animalsSeen.length >= 5,
      jobs: state.jobsSolved,
      habitats: state.habitatsSolved,
      look: state.spotsSeen.length >= 5,
      load: state.loadDone,
      caravan: state.caravanDone,
      workshop: state.figure !== null,
      quiz: state.quizScore !== null,
    };
    const chapterDone = { 1: 0, 2: 0 } as { 1: number; 2: number };
    const chapterTotal = { 1: 0, 2: 0 } as { 1: number; 2: number };
    for (const a of A_ACTIVITIES) {
      chapterTotal[a.chapter]++;
      if (done[a.id]) chapterDone[a.chapter]++;
    }
    return { state, ready, done, chapterDone, chapterTotal, totalDone: chapterDone[1] + chapterDone[2], update, reset };
  }, [state, ready, update, reset]);

  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useAJourney() {
  const ctx = useContext(C);
  if (!ctx) throw new Error("useAJourney must be used inside <AnimalsJourneyProvider>");
  return ctx;
}

export const addOnce = <T,>(list: T[], item: T) => (list.includes(item) ? list : [...list, item]);
