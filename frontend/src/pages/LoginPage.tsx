import { useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/store/auth";
import { StrandMark } from "@/components/Strands";
import { APP_NAME, MODES, STYLE } from "@/lib/modes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const SOCIAL = [
  { id: "google", label: "Google" },
  { id: "apple", label: "Apple" },
  { id: "facebook", label: "Facebook" },
] as const;

const STRAND_COLORS = ["var(--watch)", "var(--listen)", "var(--read)", "var(--do)"];

function Aside() {
  return (
    <div className="hidden flex-col justify-between overflow-hidden border-r bg-card p-10 md:flex">
      <div className="flex items-center gap-2">
        <StrandMark className="size-6" />
        <span className="font-display text-lg font-semibold">{APP_NAME}</span>
      </div>
      <div className="space-y-8">
        <p className="font-display text-4xl font-semibold leading-tight tracking-tight">Learn any skill four ways.</p>
        <p className="max-w-md text-muted-foreground">
          Every lesson comes as a diagram, a narration, a set of notes and something to try. Use the one that clicks, or all four.
        </p>
        <svg viewBox="0 0 480 140" className="w-full max-w-md" aria-hidden>
          {STRAND_COLORS.map((c, i) => {
            const y = 30 + i * 28;
            return (
              <path key={c} className="draw" pathLength={1} style={{ animationDelay: `${i * 150}ms` }}
                    d={`M8 ${y} C 90 ${y - 36}, 150 ${y + 36}, 240 ${y} S 390 ${y - 36}, 472 ${y}`}
                    fill="none" stroke={c} strokeWidth="9" strokeLinecap="round" />
            );
          })}
        </svg>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
          {MODES.map(({ id, label, icon: Icon, hint }) => (
            <li key={id} className="flex gap-2">
              <Icon className={`mt-0.5 size-4 shrink-0 ${STYLE[id].ink}`} aria-hidden />
              <span><span className="font-bold">{label}</span><br /><span className="text-muted-foreground">{hint}</span></span>
            </li>
          ))}
        </ul>
      </div>
      <p className="text-xs text-muted-foreground">Lessons keep working without internet.</p>
    </div>
  );
}

export default function LoginPage() {
  const { signIn, signUp, socialSignIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? "/dashboard";

  const [mode, setMode] = useState<"signin" | "signup">(params.get("mode") === "signup" ? "signup" : "signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const signin = mode === "signin";

  async function run(fn: () => Promise<void>) {
    setBusy(true); setError(null);
    try { await fn(); navigate(from, { replace: true }); }
    catch (e) { setError(e instanceof Error ? e.message : "Something went wrong. Try again."); setBusy(false); }
  }

  return (
    <div className="min-h-screen md:grid md:grid-cols-2">
      <Aside />
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-6">
          <div className="flex items-center gap-2 md:hidden">
            <StrandMark className="size-6" /><span className="font-display text-lg font-semibold">{APP_NAME}</span>
          </div>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">{signin ? "Welcome back" : "Create your account"}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {signin ? "Log in to pick up your lessons." : "Takes a minute. Your lessons and progress stay on this device."}
            </p>
          </div>

          <div>
            <p className="mb-2 text-sm text-muted-foreground">Continue with</p>
            <div className="grid grid-cols-3 gap-2">
              {SOCIAL.map((s) => (
                <Button key={s.id} variant="outline" disabled={busy} onClick={() => run(() => socialSignIn(s.id))}>
                  {s.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <div className="h-px flex-1 bg-border" /> or use email <div className="h-px flex-1 bg-border" />
          </div>

          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault();
            run(() => (signin ? signIn(email, password) : signUp(name, email, password)));
          }}>
            {!signin && (
              <div className="space-y-1.5">
                <Label htmlFor="name">Name</Label>
                <Input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required minLength={6}
                     autoComplete={signin ? "current-password" : "new-password"}
                     value={password} onChange={(e) => setPassword(e.target.value)} />
              {!signin && <p className="text-xs text-muted-foreground">At least 6 characters.</p>}
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? "Working…" : signin ? "Log in" : "Create account"}
            </Button>
          </form>

          <button type="button" className="text-sm underline"
                  onClick={() => { setMode(signin ? "signup" : "signin"); setError(null); }}>
            {signin ? "New here? Create an account" : "Already have an account? Log in"}
          </button>
          <p className="text-xs text-muted-foreground">Demo build: accounts are stored on this device only.</p>
        </div>
      </div>
    </div>
  );
}