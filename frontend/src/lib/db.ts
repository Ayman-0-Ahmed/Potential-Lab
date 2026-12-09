import Dexie, { type EntityTable } from "dexie";

import type { ModeId } from "./modes";

export type VarkProfile = {
  scores: Record<ModeId, number>;
  mix: Record<ModeId, number>;
  completedAt: number;
};

export interface LocalUser {
  id: string;
  email: string;
  name: string;
  provider: "email" | "google" | "apple" | "facebook";
  salt?: string;          // email accounts only
  passwordHash?: string;  // email accounts only
  createdAt: number;
  varkProfile?: VarkProfile;
}

export const db = new Dexie("hybrid-ai") as Dexie & {
  users: EntityTable<LocalUser, "id">;
};

// "&email" = unique index, so duplicate signups fail at the DB level too.
db.version(1).stores({ users: "id, &email, provider, createdAt" });
db.version(2).stores({ users: "id, &email, provider, createdAt" });