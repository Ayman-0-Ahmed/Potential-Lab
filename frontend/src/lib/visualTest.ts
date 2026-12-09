// Pure logic for the visual memory test. No React, so it is easy to test and to reuse for the
// other VARK tests later.
export const SEQ_LEN = 8;       // icons per sequence
export const ROUNDS = 3;        // sequences shown
export const STUDY_MS = 30_000; // time to memorise each sequence
export const DISTRACTORS = 4;   // extra icons mixed into the recall tray

export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Pick SEQ_LEN random icons in random order. This is the order the user must memorise. */
export const pickSequence = (allIds: readonly string[]): string[] => shuffle(allIds).slice(0, SEQ_LEN);

/** The recall tray: the studied icons plus a few look-alikes that were NOT in the sequence. */
export function buildTray(shown: readonly string[], allIds: readonly string[]): string[] {
  const decoys = shuffle(allIds.filter((id) => !shown.includes(id))).slice(0, DISTRACTORS);
  return shuffle([...shown, ...decoys]);
}

export function scoreRound(shown: readonly string[], answer: readonly (string | null)[]) {
  const positionsCorrect = shown.filter((id, i) => answer[i] === id).length;
  const itemsRecalled = shown.filter((id) => answer.includes(id)).length;
  return { positionsCorrect, itemsRecalled };
}

/** Overall score = average share of icons placed in the exact right position. */
export function overallScore(rounds: readonly { positionsCorrect: number }[]): number {
  if (rounds.length === 0) return 0;
  const mean = rounds.reduce((n, r) => n + r.positionsCorrect, 0) / rounds.length;
  return Math.round((mean / SEQ_LEN) * 100);
}

export function describeScore(score: number): string {
  if (score >= 75) return "Strong picture-order memory. Visual material is clearly working for you.";
  if (score >= 40) return "Solid. Pictures help you, and a little repetition would lock them in.";
  return "This format was harder today. That is useful to know, not a verdict. Other formats may carry more of the load for you.";
}
