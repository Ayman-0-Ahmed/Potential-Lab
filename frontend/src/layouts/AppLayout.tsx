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
    <div className="min-h-screen bg-lab-sky font-lab text-lab-deep md:grid md:grid-cols-[15rem_1fr] [&_:is(h1,h2,h3)]:font-lab">
      <aside className="border-b border-lab-tint bg-white md:min-h-screen md:border-b-0 md:border-r">
        <div className="flex h-20 items-center gap-2.5 px-5">
          <StrandMark className="size-9" />
          <span className="text-lg font-semibold">{APP_NAME}</span>
        </div>
        <nav aria-label="Main" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:px-4">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to}
              className={({ isActive }) =>
                cn("whitespace-nowrap rounded-full px-4 py-2.5 text-sm transition-colors",
                   isActive ? "bg-lab-blue font-semibold text-white" : "text-lab-muted hover:bg-lab-sky hover:text-lab-deep")}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="min-w-0">
        <header className="flex h-20 items-center justify-between border-b border-lab-tint bg-white px-5 md:px-8">
          <span className="flex items-center gap-2 text-sm text-lab-muted">
            <span className={cn("size-2 rounded-full border border-lab-muted", online && "border-transparent bg-do")} aria-hidden />
            {online ? "Online" : "Offline: lessons still work"}
          </span>
          <div className="flex items-center gap-3 text-sm">
            <div className="hidden text-right sm:block">
              <p className="font-semibold">{user?.name}</p>
              <p className="text-xs text-lab-muted">Learner</p>
            </div>
            <span className="flex size-9 items-center justify-center rounded-full bg-lab-tint text-sm font-semibold text-lab-blue" aria-hidden>
              {user?.name?.charAt(0).toUpperCase() ?? "L"}
            </span>
            <Button variant="outline" size="sm" className="rounded-full border-lab-tint normal-case tracking-normal" onClick={() => { signOut(); navigate("/"); }}>Sign out</Button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl p-5 md:p-8 lg:p-10"><Outlet /></main>
      </div>
    </div>
  );
}