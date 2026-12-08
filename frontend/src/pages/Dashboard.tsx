import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/store/auth";

const MODULES = [
  { to: "/chat", t: "Conversation" }, { to: "/vision", t: "Vision" }, { to: "/ocr", t: "OCR" },
  { to: "/speech", t: "Speech" }, { to: "/documents", t: "Documents" },
];

export default function Dashboard() {
  const user = useAuth((s) => s.user);
  const { isSuccess } = useQuery({
    queryKey: ["health"],
    queryFn: async () => {
      const r = await fetch(`${import.meta.env.VITE_API_URL}/health`);
      if (!r.ok) throw new Error();
      return true;
    },
    retry: false,
    refetchInterval: 15_000,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Welcome, {user?.name}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Cloud backend: {isSuccess ? "reachable" : "offline, running in local mode"}
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {MODULES.map((m) => (
          <Link key={m.to} to={m.to} className="rounded-lg border p-4 text-sm hover:bg-muted">{m.t}</Link>
        ))}
      </div>
    </div>
  );
}