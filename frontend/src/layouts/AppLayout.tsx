import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@/store/auth";
import { StrandMark } from "@/components/Strands";
import { APP_NAME } from "@/lib/modes";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/dashboard", label: "Today" },
  { to: "/chat", label: "Tutor" },
  { to: "/ocr", label: "Scan notes" },
  { to: "/speech", label: "Voice" },
  { to: "/vision", label: "Camera" },
  { to: "/documents", label: "Study sheets" },
  { to: "/settings", label: "Settings" },
];

function useOnline() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const up = () => setOnline(true), down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => { window.removeEventListener("online", up); window.removeEventListener("offline", down); };
  }, []);
  return online;
}

export default function AppLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const online = useOnline();

  return (
    <div className="min-h-screen md:grid md:grid-cols-[13rem_1fr]">
      <aside className="border-b bg-card md:min-h-screen md:border-b-0 md:border-r">
        <div className="flex items-center gap-2 px-4 py-3 md:py-5">
          <StrandMark className="size-6" />
          <span className="font-display text-lg font-semibold">{APP_NAME}</span>
        </div>
        <nav aria-label="Main" className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col md:px-3">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to}
              className={({ isActive }) =>
                cn("whitespace-nowrap rounded-md px-3 py-2 text-sm",
                   isActive ? "bg-secondary font-bold" : "text-muted-foreground hover:bg-secondary/60")}>
              {n.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="min-w-0">
        <header className="flex items-center justify-between border-b bg-card px-5 py-2.5 md:px-8">
          <span className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className={cn("size-2 rounded-full border border-foreground", online && "bg-foreground")} aria-hidden />
            {online ? "Online" : "Offline: lessons still work"}
          </span>
          <div className="flex items-center gap-3 text-sm">
            <span>{user?.name}</span>
            <Button variant="outline" size="sm" onClick={() => { signOut(); navigate("/"); }}>Sign out</Button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl p-5 md:p-8"><Outlet /></main>
      </div>
    </div>
  );
}