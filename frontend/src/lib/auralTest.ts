// Pure logic for the auditory memory test (digit span): hear digits, type them back.
// Same shape as lib/visualTest.ts so the two scores are comparable.
export const AURAL_ROUNDS = 3;      // sequences played
export const AURAL_LEN = 7;         // digits per sequence (typical adult forward span is about 7)
export const DIGIT_EVERY_MS = 1000; // one digit per second, the usual pacing for digit-span tasks

export const DIGIT_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"] as const;

/** Random digits, but no digit three times in a row and no run like 4-5-6, which are too easy to chunk. */
export function pickDigits(len = AURAL_LEN, rng: () => number = Math.random): number[] {
  for (;;) {
    const d = Array.from({ length: len }, () => Math.floor(rng() * 10));
    const bad = d.some((v, i) =>
      i >= 2 && ((d[i - 1] === v && d[i - 2] === v) || (d[i - 1] - d[i - 2] === 1 && v - d[i - 1] === 1) || (d[i - 2] - d[i - 1] === 1 && d[i - 1] - v === 1)));
    if (!bad) return d;
  }
}

export function scoreDigits(shown: readonly number[], answer: readonly (number | null)[]) {
  const positionsCorrect = shown.filter((d, i) => answer[i] === d).length;
  // Digits remembered anywhere: count each spoken digit at most once per time it was spoken.
  const pool = answer.filter((d): d is number => d !== null);
  let itemsRecalled = 0;
  for (const d of shown) {
    const at = pool.indexOf(d);
    if (at !== -1) { itemsRecalled++; pool.splice(at, 1); }
  }
  return { positionsCorrect, itemsRecalled };
}

/** Overall score = average share of digits typed in the exact right position. */
export function overallAuralScore(rounds: readonly { positionsCorrect: number; shown: readonly number[] }[]): number {
  if (rounds.length === 0) return 0;
  const mean = rounds.reduce((n, r) => n + r.positionsCorrect / r.shown.length, 0) / rounds.length;
  return Math.round(mean * 100);
}

export function describeAural(score: number): string {
  if (score >= 75) return "Strong sound-order memory. Spoken material is clearly working for you.";
  if (score >= 40) return "Solid. Hearing things helps you, and a little repetition would lock them in.";
  return "This format was harder today. That is useful to know, not a verdict. Other formats may carry more of the load for you.";
}
