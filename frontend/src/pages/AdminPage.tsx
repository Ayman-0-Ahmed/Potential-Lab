import { useState } from "react";
import { Link } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { createEmailUser, useAuth } from "@/store/auth";
import { StrandMark } from "@/components/Strands";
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
    <div className="mx-auto max-w-4xl space-y-8 p-6 md:p-10">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <StrandMark className="size-6" />
          <h1 className="text-2xl font-semibold tracking-tight">{APP_NAME} admin</h1>
        </div>
        <Link to="/" className="text-sm underline">Back to app</Link>
      </header>

      <dl className="grid grid-cols-2 gap-6 sm:grid-cols-5">
        <div>
          <dt className="text-sm text-muted-foreground">All accounts</dt>
          <dd className="font-display text-3xl font-semibold tabular-nums">{users?.length ?? 0}</dd>
        </div>
        {PROVIDERS.map((p) => (
          <div key={p}>
            <dt className="text-sm capitalize text-muted-foreground">{p}</dt>
            <dd className="font-display text-3xl font-semibold tabular-nums">{users?.filter((u) => u.provider === p).length ?? 0}</dd>
          </div>
        ))}
      </dl>

      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={addDemo}>Add demo account</Button>
          <Button size="sm" variant="outline" onClick={exportJson}>Export accounts (JSON)</Button>
          <Button size="sm" variant="destructive"
                  onClick={async () => { if (confirm("Delete all accounts on this device?")) { await db.users.clear(); signOut(); } }}>
            Delete all accounts
          </Button>
        </div>
        <p role="status" className="min-h-5 text-sm text-muted-foreground">{note}</p>
      </div>

      {users && users.length === 0 ? (
        <p className="border-y py-10 text-center text-muted-foreground">
          No accounts yet. Create one on the login page, or add the demo account above.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="py-2 font-normal">Name</th><th className="font-normal">Email</th>
                <th className="font-normal">Signed up with</th><th className="font-normal">Created</th><th />
              </tr>
            </thead>
            <tbody>
              {users?.map((u) => (
                <tr key={u.id} className="border-b">
                  <td className="py-2.5 font-medium">{u.name}</td>
                  <td>{u.email}</td>
                  <td className="capitalize">{u.provider}</td>
                  <td className="tabular-nums">{new Date(u.createdAt).toLocaleString()}</td>
                  <td className="text-right"><Button size="sm" variant="ghost" onClick={() => remove(u.id)}>Delete</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}