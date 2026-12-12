import Dexie, { type EntityTable } from "dexie";

export type VisualRound = {
  shown: string[];            // icon ids in the order they were shown
  answer: (string | null)[];  // icon ids the user placed, in order
  positionsCorrect: number;   // icons in exactly the right slot
  itemsRecalled: number;      // icons remembered at all, in any slot
};

export type VisualResult = { rounds: VisualRound[]; score: number; completedAt: number };

export type AuralRound = {
  shown: number[];            // digits that were spoken, in order
  answer: (number | null)[];  // digits the user typed back (null = left blank)
  positionsCorrect: number;   // digits in exactly the right slot
  itemsRecalled: number;      // digits remembered at all, in any slot
};

export type AuralResult = { rounds: AuralRound[]; score: number; completedAt: number };

export type ReadRound = {
  passageId: string;
  text: string;            // the passage that was shown
  keywords: string[];      // the details that count (names, numbers, colours, places)
  recalled: boolean[];     // per keyword: did the written answer contain it?
  written: string;         // what the user wrote
  wordsKept: number;       // % of the passage's words that reappear in the same order (secondary measure)
  readMs: number;          // time spent reading before the passage hid
};

export type ReadResult = { rounds: ReadRound[]; score: number; completedAt: number };

/** One entry per VARK test. The kinesthetic test will be added later. */
export type VarkResults = { visual?: VisualResult; aural?: AuralResult; read?: ReadResult };

export interface LocalUser {
  id: string;
  email: string;
  name: string;
  provider: "email" | "google" | "apple" | "facebook";
  salt?: string;          // email accounts only
  passwordHash?: string;  // email accounts only
  createdAt: number;
  vark?: VarkResults;
}

export const db = new Dexie("hybrid-ai") as Dexie & {
  users: EntityTable<LocalUser, "id">;
};

// "&email" = unique index, so duplicate signups fail at the DB level too.
db.version(1).stores({ users: "id, &email, provider, createdAt" });
db.version(2).stores({ users: "id, &email, provider, createdAt" });