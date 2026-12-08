import { NavLink, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "@/store/auth";
import { Button } from "@/components/ui/button";

const NAV = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/chat", label: "Conversation" },
  { to: "/vision", label: "Vision" },
  { to: "/ocr", label: "OCR" },
  { to: "/speech", label: "Speech" },
  { to: "/documents", label: "Documents" },
  { to: "/settings", label: "Settings" },
];

function useOnline() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);
  return online;
}

export default function AppLayout() {
  const { user, signOut } = useAuth();
  const online = useOnline();

  return (
    <div className="flex min-h-screen">
      <aside className="w-56 shrink-0 border-r p-4 flex flex-col gap-1">
        <div className="font-semibold mb-4">Hybrid AI</div>
        {NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            className={({ isActive }) =>
              `rounded px-3 py-2 text-sm ${isActive ? "bg-muted font-medium" : "hover:bg-muted/60"}`
            }
          >
            {n.label}
          </NavLink>
        ))}
      </aside>
      <div className="flex-1 flex flex-col">
        <header className="flex items-center justify-between border-b px-6 py-3">
          <span className={`text-xs ${online ? "text-green-600" : "text-amber-600"}`}>
            ● {online ? "Online" : "Offline (local mode)"}
          </span>
          <div className="flex items-center gap-3 text-sm">
            <span>{user?.name}</span>
            <Button variant="outline" size="sm" onClick={() => { signOut(); navigate("/"); }}>
              Sign out
            </Button>
          </div>
        </header>
        <main className="p-6"><Outlet /></main>
      </div>
    </div>
  );
}