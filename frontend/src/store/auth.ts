import { create } from "zustand";
import { persist } from "zustand/middleware";
import { db, type AuralResult, type LocalUser, type ReadResult, type VisualResult } from "@/lib/db";
import { hashPassword, newSalt } from "@/lib/crypto";

export type SessionUser = Pick<LocalUser, "id" | "email" | "name" | "provider" | "vark">;
type Social = Exclude<LocalUser["provider"], "email">;

const norm = (e: string) => e.trim().toLowerCase();
const toSession = (u: LocalUser): SessionUser => ({ id: u.id, email: u.email, name: u.name, provider: u.provider, vark: u.vark });

// Exported so the admin page can seed demo accounts without logging in as them.
export async function createEmailUser(name: string, email: string, password: string): Promise<LocalUser> {
  const e = norm(email);
  if (await db.users.where("email").equals(e).first()) throw new Error("An account with this email already exists.");
  const salt = newSalt();
  const user: LocalUser = {
    id: crypto.randomUUID(), email: e, name: name.trim() || e.split("@")[0],
    provider: "email", salt, passwordHash: await hashPassword(password, salt), createdAt: Date.now(),
  };
  await db.users.add(user);
  return user;
}

type AuthState = {
  user: SessionUser | null;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  socialSignIn: (provider: Social) => Promise<void>;
  saveVisualResult: (result: VisualResult) => Promise<void>;
  saveAuralResult: (result: AuralResult) => Promise<void>;
  saveReadResult: (result: ReadResult) => Promise<void>;
  signOut: () => void;
};

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      signUp: async (name, email, password) => {
        set({ user: toSession(await createEmailUser(name, email, password)) });
      },
      signIn: async (email, password) => {
        const u = await db.users.where("email").equals(norm(email)).first();
        const ok = u?.salt && u.passwordHash && (await hashPassword(password, u.salt)) === u.passwordHash;
        if (!u || !ok) throw new Error("Wrong email or password.");
        set({ user: toSession(u) });
      },
      // SIMULATED: no real OAuth happens. Creates/reuses a local account per provider.
      socialSignIn: async (provider) => {
        await new Promise((r) => setTimeout(r, 700)); // fake "redirect" delay so it feels real
        const email = `demo.${provider}@example.com`;
        let u = await db.users.where("email").equals(email).first();
        if (!u) {
          u = { id: crypto.randomUUID(), email, name: `${provider[0].toUpperCase()}${provider.slice(1)} User`, provider, createdAt: Date.now() };
          await db.users.add(u);
        }
        set({ user: toSession(u) });
      },
      saveVisualResult: async (visual) => {
        const current = get().user;
        if (!current) return;
        const vark = { ...current.vark, visual };
        await db.users.update(current.id, { vark });
        set({ user: { ...current, vark } });
      },
      saveAuralResult: async (aural) => {
        const current = get().user;
        if (!current) return;
        const vark = { ...current.vark, aural };
        await db.users.update(current.id, { vark });
        set({ user: { ...current, vark } });
      },
      saveReadResult: async (read) => {
        const current = get().user;
        if (!current) return;
        const vark = { ...current.vark, read };
        await db.users.update(current.id, { vark });
        set({ user: { ...current, vark } });
      },
      signOut: () => set({ user: null }),
    }),
    { name: "hybrid-ai-session" } // persists the session in localStorage
  )
);