import type { ModeId } from "@/lib/modes";

export type Skill = { id: string; name: string; lessons: number; done: Record<ModeId, number> };

export const SKILLS: Skill[] = [
  { id: "electronics", name: "Electronics basics", lessons: 12, done: { watch: 9, listen: 5, read: 11, do: 4 } },
  { id: "spanish", name: "Spanish for travel", lessons: 20, done: { watch: 6, listen: 14, read: 8, do: 3 } },
  { id: "unity", name: "Unity scripting", lessons: 16, done: { watch: 7, listen: 2, read: 10, do: 9 } },
  { id: "guitar", name: "Guitar chords", lessons: 10, done: { watch: 4, listen: 6, read: 2, do: 7 } },
];

export const WEEK_MINUTES: Record<ModeId, number> = { watch: 42, listen: 18, read: 55, do: 12 };

export const NEW_SKILLS = ["Soldering", "Public speaking", "Spreadsheet formulas", "Basic first aid", "Photography"];