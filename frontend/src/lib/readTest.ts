// Pure logic for the read/write memory test: read a short passage, it hides, write what you remember.
// Scored on key details recalled, so it can be marked objectively, like the visual and aural tests.
export const READ_ROUNDS = 3;     // passages shown
export const READ_SECONDS = 25;   // time to read each one (about 30 words)

// Key details are wrapped in *asterisks*. They are all concrete and invented, so prior knowledge does not help.
// Every passage has exactly 7 keys in 24-28 words, so rounds are equally hard. Keys are single words, and
// numbers stay at or below 100 so "seven" and "7" count as the same.
export type Passage = { id: string; text: string };

export const PASSAGES: Passage[] = [
  { id: "lighthouse", text: "The *lighthouse* keeper, *Mara*, painted *seven* wooden doors bright *green* before the big *storm* arrived on *Tuesday* and every light in the *harbour* went out." },
  { id: "bakery", text: "Every morning at *six*, *Omar* carries *twelve* warm loaves of *rye* bread from the little *bakery* on *Cedar* Street to the busy *market* downtown." },
  { id: "train", text: "A *silver* train left *Lisbon* with *forty* passengers, a *red* piano and *three* sleeping *dogs*, heading north through the snowy *mountains* just after sunrise." },
  { id: "garden", text: "In the *garden*, *Priya* planted *nine* tomato *seeds* beside the *blue* fence, then watered them with a *yellow* can until *noon* while her neighbour hummed." },
  { id: "museum", text: "The *museum* opened a new *room* for *ancient* maps, and a guide named *Felix* showed *eleven* visitors the *oldest* map, which was drawn on *leather*." },
  { id: "fox", text: "During the long *winter*, a thin red *fox* quietly crossed the *frozen* lake at *midnight*, leaving *five* small tracks beside a *wooden* boat near the *shore*." },
  { id: "hike", text: "*Ana* packed *two* paper maps, a *compass* and *eight* crunchy apples for the long *hike* to *Willow* Lake, leaving quietly at *dawn* with her brother." },
  { id: "library", text: "The *library* on *Maple* Road lends *kites* on *Fridays*, and last week *sixty* *children* borrowed one each to fly above the old stone *bridge*." },
  { id: "clock", text: "*Ravi* repaired the old *clock* in the quiet *town* square with a *brass* gear, three *screws* and a tiny *spring*, finishing just before *nightfall*." },
  { id: "market", text: "On *Saturday*, a busy *market* by the *river* sold sweet *purple* carrots, *fourteen* kinds of *cheese* and one very loud singing parrot named *Biscuit*." },
];

export type Segment = { text: string; key: number | null }; // key = index into the passage's keywords, or null for plain text

export function parsePassage(p: Passage): { id: string; text: string; keywords: string[]; segments: Segment[] } {
  const keywords: string[] = [];
  const segments: Segment[] = [];
  let last = 0;
  for (const m of p.text.matchAll(/\*([^*]+)\*/g)) {
    if (m.index! > last) segments.push({ text: p.text.slice(last, m.index), key: null });
    segments.push({ text: m[1], key: keywords.length });
    keywords.push(m[1]);
    last = m.index! + m[0].length;
  }
  if (last < p.text.length) segments.push({ text: p.text.slice(last), key: null });
  return { id: p.id, text: segments.map((s) => s.text).join(""), keywords, segments };
}

export function pickPassages(n = READ_ROUNDS, rng: () => number = Math.random): Passage[] {
  const pool = [...PASSAGES];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, n);
}

/* ---------------- matching ---------------- */

const NUMBER_WORDS: Record<string, string> = {
  zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10",
  eleven: "11", twelve: "12", thirteen: "13", fourteen: "14", fifteen: "15", sixteen: "16", seventeen: "17", eighteen: "18",
  nineteen: "19", twenty: "20", thirty: "30", forty: "40", fifty: "50", sixty: "60", seventy: "70", eighty: "80", ninety: "90", hundred: "100",
};

/** Lower-case, drop punctuation and possessives, turn number words into digits, and strip a plural "s". */
export function normalizeWord(raw: string): string {
  let w = raw.toLowerCase().replace(/['’]s$/, "").replace(/[^\p{L}\p{N}]/gu, "");
  if (w in NUMBER_WORDS) return NUMBER_WORDS[w];
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
  return w;
}

export const tokenize = (s: string): string[] => s.split(/[^\p{L}\p{N}'’]+/u).map(normalizeWord).filter(Boolean);

function distance(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0]; prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const up = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = up;
    }
  }
  return prev[b.length];
}

/**
 * For each key detail, was it written? Exact match after normalising, or one typo for longer words
 * (6+ letters, so "story" never counts as "storm"). A written word can only satisfy one key.
 */
export function recallKeys(keywords: readonly string[], written: string): boolean[] {
  const bag = tokenize(written);
  const used = new Array(bag.length).fill(false);
  const take = (test: (w: string) => boolean) => {
    const i = bag.findIndex((w, k) => !used[k] && test(w));
    if (i === -1) return false;
    used[i] = true; return true;
  };
  const keys = keywords.map(normalizeWord);
  // exact matches first, so a typo never steals a word another key needs
  const found = keys.map((k) => take((w) => w === k));
  return keys.map((k, i) => found[i] || (k.length >= 6 && !/^\d+$/.test(k) && take((w) => distance(w, k) <= 1)));
}

/** Share of the passage's words that reappear in the same order (longest common subsequence). */
export function wordsKept(passage: string, written: string): number {
  const a = tokenize(passage), b = tokenize(written);
  if (!a.length) return 0;
  const row = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    let diag = 0;
    for (let j = 1; j <= b.length; j++) {
      const up = row[j];
      row[j] = a[i - 1] === b[j - 1] ? diag + 1 : Math.max(row[j], row[j - 1]);
      diag = up;
    }
  }
  return Math.round((row[b.length] / a.length) * 100);
}

/** Overall score = average share of key details written back. */
export function overallReadScore(rounds: readonly { recalled: readonly boolean[] }[]): number {
  if (!rounds.length) return 0;
  const mean = rounds.reduce((n, r) => n + r.recalled.filter(Boolean).length / r.recalled.length, 0) / rounds.length;
  return Math.round(mean * 100);
}

export function describeRead(score: number): string {
  if (score >= 75) return "Strong written recall. Reading something and writing it back is clearly working for you.";
  if (score >= 40) return "Solid. Words on a page stick for you, and taking your own notes would lock them in further.";
  return "This format was harder today. That is useful to know, not a verdict. Other formats may carry more of the load for you.";
}
