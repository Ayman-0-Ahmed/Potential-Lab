import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { createEmailUser, useAuth } from "@/store/auth";
import { Button } from "@/components/ui/button";

export default function AdminPage() {
  const users = useLiveQuery(() => db.users.orderBy("createdAt").reverse().toArray(), []);
  const { user: me, signOut } = useAuth();

  async function remove(id: string) {
    await db.users.delete(id);
    if (id === me?.id) signOut();
  }

  async function seedDemo() {
    try { await createEmailUser("Demo User", "demo@demo.com", "demo1234"); }
    catch { /* already exists */ }
  }

  function exportJson() {
    // Credentials (salt/hash) are deliberately left out of the export.
    const data = (users ?? []).map(({ salt, passwordHash, ...rest }) => rest);
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "users.json" });
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-4xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Admin</h1>
        <a href="/" className="text-sm underline">← Back to app</a>
      </div>

      <div className="text-sm">
        Current session: {me ? `${me.email} (${me.provider})` : "none"}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={seedDemo}>Seed demo account</Button>
        <Button size="sm" variant="outline" onClick={exportJson}>Export JSON</Button>
        <Button size="sm" variant="destructive"
                onClick={async () => { if (confirm("Delete ALL accounts?")) { await db.users.clear(); signOut(); } }}>
          Delete all
        </Button>
      </div>

      <table className="w-full text-sm">
        <thead><tr className="text-left border-b">
          <th className="py-2">Name</th><th>Email</th><th>Provider</th><th>Created</th><th />
        </tr></thead>
        <tbody>
          {users?.map((u) => (
            <tr key={u.id} className="border-b">
              <td className="py-2">{u.name}</td>
              <td>{u.email}</td>
              <td>{u.provider}</td>
              <td>{new Date(u.createdAt).toLocaleString()}</td>
              <td className="text-right">
                <Button size="sm" variant="ghost" onClick={() => remove(u.id)}>Delete</Button>
              </td>
            </tr>
          ))}
          {users?.length === 0 && <tr><td colSpan={5} className="py-6 text-center text-muted-foreground">No accounts yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}