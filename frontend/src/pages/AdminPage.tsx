import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Download, Plus, Trash2, Users } from "lucide-react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { createEmailUser, useAuth } from "@/store/auth";
import { LabMark } from "@/components/illustrations";
import { APP_NAME } from "@/lib/modes";
import { Button } from "@/components/ui/button";

const PROVIDERS = ["email", "google", "apple", "facebook"] as const;

export default function AdminPage() {
  const users = useLiveQuery(() => db.users.orderBy("createdAt").reverse().toArray(), []);
  const { user: me, signOut } = useAuth();
  const [note, setNote] = useState<string | null>(null);

  async function remove(id: string) {
    await db.users.delete(id);
    if (id === me?.id) signOut();
  }

  async function addDemo() {
    try { await createEmailUser("Demo User", "demo@demo.com", "demo1234"); setNote("Added demo@demo.com with password demo1234."); }
    catch { setNote("demo@demo.com already exists."); }
  }

  function exportJson() {
    const data = (users ?? []).map((u) => ({ id: u.id, name: u.name, email: u.email, provider: u.provider, createdAt: u.createdAt })); // credentials excluded
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    Object.assign(document.createElement("a"), { href: url, download: "accounts.json" }).click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-lab-sky font-lab text-lab-deep [&_:is(h1,h2,h3)]:font-lab">
      <header className="border-b border-lab-tint bg-white">
        <div className="mx-auto flex h-21 max-w-6xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <LabMark className="size-8" />
            <span className="text-xl font-semibold">{APP_NAME}</span>
          </Link>
          <Link to="/" className="flex items-center gap-2 text-sm font-medium text-lab-muted hover:text-lab-deep">
            <ArrowLeft className="size-4" aria-hidden /> Back to app
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10 md:py-14">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-sm font-semibold text-lab-blue">DEVICE WORKSPACE</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight">Account admin</h1>
            <p className="mt-2 text-lab-muted">Manage accounts stored on this device.</p>
          </div>
          <div className="flex items-center gap-3 rounded-full bg-lab-blue px-5 py-3 text-white">
            <Users className="size-5 text-lab-sun" aria-hidden />
            <div>
              <p className="text-xs text-white/75">All accounts</p>
              <p className="text-xl font-semibold tabular-nums">{users?.length ?? 0}</p>
            </div>
          </div>
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-lab-tint bg-lab-tint sm:grid-cols-4">
          {PROVIDERS.map((provider) => (
            <div key={provider} className="bg-white px-5 py-5">
              <dt className="text-sm capitalize text-lab-muted">{provider}</dt>
              <dd className="mt-1 text-3xl font-semibold tabular-nums">{users?.filter((account) => account.provider === provider).length ?? 0}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-wrap items-center gap-2">
          <Button size="sm" className="rounded-full bg-lab-sun text-lab-deep normal-case tracking-normal hover:brightness-95" onClick={addDemo}>
            <Plus className="size-4" aria-hidden /> Add demo account
          </Button>
          <Button size="sm" variant="outline" className="rounded-full border-lab-tint bg-white normal-case tracking-normal" onClick={exportJson}>
            <Download className="size-4" aria-hidden /> Export JSON
          </Button>
          <Button size="sm" variant="destructive" className="rounded-full normal-case tracking-normal sm:ml-auto"
                  onClick={async () => { if (confirm("Delete all accounts on this device?")) { await db.users.clear(); signOut(); } }}>
            <Trash2 className="size-4" aria-hidden /> Delete all
          </Button>
        </div>
        <p role="status" className="mt-3 min-h-5 text-sm text-lab-muted">{note}</p>

        {users && users.length === 0 ? (
          <div className="mt-6 border-y border-lab-tint py-14 text-center">
            <p className="font-semibold">No accounts yet</p>
            <p className="mt-1 text-sm text-lab-muted">Create one on the login page, or add the demo account above.</p>
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto rounded-2xl border border-lab-tint bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-lab-tint text-left text-lab-muted">
                  <th className="px-5 py-3 font-medium">Name</th><th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Signed up with</th><th className="px-5 py-3 font-medium">Created</th>
                  <th className="px-5 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {users?.map((account) => (
                  <tr key={account.id} className="border-b border-lab-tint last:border-b-0">
                    <td className="px-5 py-4 font-semibold">{account.name}</td>
                    <td className="px-5 py-4 text-lab-muted">{account.email}</td>
                    <td className="px-5 py-4 capitalize">{account.provider}</td>
                    <td className="px-5 py-4 tabular-nums text-lab-muted">{new Date(account.createdAt).toLocaleString()}</td>
                    <td className="px-5 py-3 text-right">
                      <Button size="icon-sm" variant="ghost" className="rounded-full text-lab-muted hover:text-destructive" aria-label={`Delete ${account.name}`} onClick={() => remove(account.id)}>
                        <Trash2 className="size-4" aria-hidden />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}