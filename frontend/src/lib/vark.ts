import type { LucideIcon } from "lucide-react";
import type { VarkResults } from "@/lib/db";
import { MODES, STYLE } from "@/lib/modes";

export type FormatId = "visual" | "aural" | "read" | "kinesthetic";
export const FORMAT_IDS: FormatId[] = ["visual", "aural", "read", "kinesthetic"];

/** Four whole numbers that always add up to exactly 100. */
export type VarkIndex = Record<FormatId, number>;

// Each VARK format reuses the app's existing mode colours and icons (watch, listen, read, do).
const NAME: Record<FormatId, { label: string; verb: string }> = {
  visual: { label: "Visual", verb: "Watch" },
  aural: { label: "Aural", verb: "Listen" },
  read: { label: "Read/write", verb: "Read" },
  kinesthetic: { label: "Kinesthetic", verb: "Do" },
};

export const FORMAT: Record<FormatId, { label: string; verb: string; icon: LucideIcon; fill: string; ink: string; soft: string }> = {
  visual: { ...NAME.visual, icon: MODES[0].icon, ...STYLE.watch, soft: "bg-watch/15" },
  aural: { ...NAME.aural, icon: MODES[1].icon, ...STYLE.listen, soft: "bg-listen/15" },
  read: { ...NAME.read, icon: MODES[2].icon, ...STYLE.read, soft: "bg-read/20" },
  kinesthetic: { ...NAME.kinesthetic, icon: MODES[3].icon, ...STYLE.do, soft: "bg-do/15" },
};

/**
 * Turn any non-negative weights into whole percentages that sum to exactly 100
 * (largest-remainder rounding, so 33.3 / 33.3 / 33.3 / 0 becomes 34 / 33 / 33 / 0, never 99).
 */
export function toPercentages(weights: readonly number[]): number[] {
  const total = weights.reduce((n, w) => n + Math.max(0, w), 0);
  if (total <= 0) return weights.map((_, i) => (i < 100 % weights.length ? Math.floor(100 / weights.length) + 1 : Math.floor(100 / weights.length)));
  const raw = weights.map((w) => (Math.max(0, w) / total) * 100);
  const out = raw.map(Math.floor);
  let rest = 100 - out.reduce((n, v) => n + v, 0);
  const order = raw.map((r, i) => ({ i, frac: r - Math.floor(r) })).sort((a, b) => b.frac - a.frac || a.i - b.i);
  for (const { i } of order) { if (rest-- <= 0) break; out[i]++; }
  return out;
}

const SCORE_FLOOR = 5; // nobody ends up at 0%: a low score on one day is not "none of this format"

export type IndexInfo = { index: VarkIndex; measured: Record<FormatId, boolean>; testsTaken: number; personal: boolean };

/**
 * Build the VARK index from test scores (0-100). Formats without a test yet get the average of the
 * ones that were measured, so they stay neutral instead of dragging the others up or down.
 * With fewer than two tests there is nothing to compare, so the index is an even 25/25/25/25.
 */
export function computeVarkIndex(vark: VarkResults | undefined): IndexInfo {
  const scores: Record<FormatId, number | undefined> = {
    visual: vark?.visual?.score, aural: vark?.aural?.score, read: vark?.read?.score, kinesthetic: undefined,
  };
  const measured = Object.fromEntries(FORMAT_IDS.map((f) => [f, scores[f] !== undefined])) as Record<FormatId, boolean>;
  const known = FORMAT_IDS.map((f) => scores[f]).filter((s): s is number => s !== undefined);
  const personal = known.length >= 2;
  if (!personal) return { index: { visual: 25, aural: 25, read: 25, kinesthetic: 25 }, measured, testsTaken: known.length, personal };
  const neutral = known.reduce((n, s) => n + s, 0) / known.length;
  const pct = toPercentages(FORMAT_IDS.map((f) => Math.max(SCORE_FLOOR, scores[f] ?? neutral)));
  return { index: { visual: pct[0], aural: pct[1], read: pct[2], kinesthetic: pct[3] }, measured, testsTaken: known.length, personal };
}

export const indexTotal = (i: VarkIndex) => FORMAT_IDS.reduce((n, f) => n + i[f], 0);

/** Ready-made indexes for previewing how the lesson adapts. Each adds up to 100. */
export const PRESETS: { id: string; label: string; index: VarkIndex }[] = [
  { id: "visual", label: "Visual-led (55 / 15 / 15 / 15)", index: { visual: 55, aural: 15, read: 15, kinesthetic: 15 } },
  { id: "aural", label: "Aural-led (15 / 55 / 15 / 15)", index: { visual: 15, aural: 55, read: 15, kinesthetic: 15 } },
  { id: "read", label: "Read/write-led (15 / 15 / 55 / 15)", index: { visual: 15, aural: 15, read: 55, kinesthetic: 15 } },
  { id: "kinesthetic", label: "Kinesthetic-led (15 / 15 / 15 / 55)", index: { visual: 15, aural: 15, read: 15, kinesthetic: 55 } },
  { id: "mixed", label: "Mixed (40 / 10 / 35 / 15)", index: { visual: 40, aural: 10, read: 35, kinesthetic: 15 } },
  { id: "balanced", label: "Balanced (25 / 25 / 25 / 25)", index: { visual: 25, aural: 25, read: 25, kinesthetic: 25 } },
];

/* ---------------- lesson plan ---------------- */

export type Depth = "deep" | "core" | "light";
export type FormatPlan = { id: FormatId; percent: number; rank: number; depth: Depth; open: boolean };

export const DEPTH_LABEL: Record<Depth, string> = { deep: "Full depth", core: "Core", light: "Quick take" };

/** Strongest format first. Ties keep the V-A-R-K order so the plan is stable. */
export function planLesson(index: VarkIndex): FormatPlan[] {
  return FORMAT_IDS
    .map((id, k) => ({ id, percent: index[id], k }))
    .sort((a, b) => b.percent - a.percent || a.k - b.k)
    .map(({ id, percent }, rank) => {
      const depth: Depth = percent >= 30 ? "deep" : percent >= 20 ? "core" : "light";
      return { id, percent, rank, depth, open: rank === 0 || depth !== "light" };
    });
}

const MINUTES_PER_CHAPTER: Record<FormatId, number> = { visual: 1.5, aural: 2, read: 2, kinesthetic: 3 };
const DEPTH_FACTOR: Record<Depth, number> = { deep: 1.4, core: 1, light: 0.4 };

/**
 * Rough time at this plan, rounded to 5 minutes: the lead format in full, other open formats skimmed
 * at half time, light formats a glance. Nobody needs to finish every format in every chapter.
 */
export function estimateMinutes(plan: FormatPlan[], chapters: number, extra = 5): number {
  const perChapter = plan.reduce((n, p) => {
    const t = MINUTES_PER_CHAPTER[p.id] * DEPTH_FACTOR[p.depth];
    return n + (p.rank === 0 ? t : p.open ? t * 0.5 : 0.5);
  }, 0);
  return Math.round((perChapter * chapters + extra) / 5) * 5;
}

export function describePlan(plan: FormatPlan[]): string {
  const lead = plan[0];
  const light = plan.filter((p) => p.depth === "light").map((p) => FORMAT[p.id].label.toLowerCase());
  const head = `Every chapter starts with ${FORMAT[lead.id].verb.toLowerCase()} (${lead.percent}%), in full depth.`;
  const tail = light.length ? ` ${light.join(" and ")} ${light.length > 1 ? "are" : "is"} kept to a quick take, and still one tap away.` : " Nothing is kept short: your profile is balanced.";
  return head + tail;
}

/** Split `total` mastery questions across formats: at least one each, the rest by index (largest remainder). */
export function allocateQuestions(index: VarkIndex, total = 8): Record<FormatId, number> {
  const extra = total - FORMAT_IDS.length;
  const shares = toPercentages(FORMAT_IDS.map((f) => index[f]));
  const raw = shares.map((s) => (s / 100) * extra);
  const base = raw.map(Math.floor);
  let rest = extra - base.reduce((n, v) => n + v, 0);
  [...raw.keys()].sort((a, b) => raw[b] - Math.floor(raw[b]) - (raw[a] - Math.floor(raw[a])) || a - b).forEach((i) => { if (rest-- > 0) base[i]++; });
  return Object.fromEntries(FORMAT_IDS.map((f, i) => [f, 1 + base[i]])) as Record<FormatId, number>;
}
