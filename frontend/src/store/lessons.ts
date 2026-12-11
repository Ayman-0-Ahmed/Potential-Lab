import { create } from "zustand";
import { persist } from "zustand/middleware";

export type LessonProgress = { done: string[]; mastery?: { correct: number; total: number; at: number } };
const key = (userId: string, lessonId: string) => `${userId}:${lessonId}`;
const EMPTY: LessonProgress = { done: [] };

type State = {
  byKey: Record<string, LessonProgress>;
  setChapterDone: (userId: string, lessonId: string, chapter: string, done: boolean) => void;
  setMastery: (userId: string, lessonId: string, correct: number, total: number) => void;
  reset: (userId: string, lessonId: string) => void;
};

export const useLessons = create<State>()(
  persist(
    (set) => ({
      byKey: {},
      setChapterDone: (u, l, chapter, done) =>
        set((s) => {
          const cur = s.byKey[key(u, l)] ?? EMPTY;
          const list = done ? [...new Set([...cur.done, chapter])] : cur.done.filter((c) => c !== chapter);
          return { byKey: { ...s.byKey, [key(u, l)]: { ...cur, done: list } } };
        }),
      setMastery: (u, l, correct, total) =>
        set((s) => ({ byKey: { ...s.byKey, [key(u, l)]: { ...(s.byKey[key(u, l)] ?? EMPTY), mastery: { correct, total, at: Date.now() } } } })),
      reset: (u, l) => set((s) => ({ byKey: { ...s.byKey, [key(u, l)]: EMPTY } })),
    }),
    { name: "potential-lab-lessons" }
  )
);

export const useLessonProgress = (userId: string | undefined, lessonId: string): LessonProgress =>
  useLessons((s) => (userId ? s.byKey[key(userId, lessonId)] : undefined) ?? EMPTY);
