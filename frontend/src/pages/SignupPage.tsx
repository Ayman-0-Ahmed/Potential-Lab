import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/store/auth";
import { LabMark, WatchArt } from "@/components/illustrations";
import { APP_NAME } from "@/lib/modes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const SOCIAL = [
  { id: "google", label: "Google" },
  { id: "apple", label: "Apple" },
  { id: "facebook", label: "Facebook" },
] as const;

function Aside() {
  return (
    <aside className="hidden min-h-[calc(100vh-5.25rem)] flex-col justify-between bg-lab-blue p-10 text-white md:flex md:p-12">
      <div>
        <p className="text-sm font-semibold text-lab-sun">START SMALL, LEARN ANYTHING</p>
        <h2 className="mt-5 max-w-md text-4xl font-semibold leading-tight tracking-tight">
          Build a skill one lesson at a time.
        </h2>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-white/85">
          Choose the format that fits today. Your account and progress stay on this device.
        </p>
      </div>
      <WatchArt className="mx-auto w-full max-w-xs" />
      <p className="text-sm text-white/75">Lessons keep working without internet.</p>
    </aside>
  );
}

export default function SignupPage() {
  const { signUp, socialSignIn } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await fn();
      // Brand-new accounts take the visual test first; returning demo accounts go to the dashboard.
      const tested = Boolean(useAuth.getState().user?.vark?.visual);
      navigate(tested ? "/dashboard" : "/test/visual", { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-lab-sky font-lab text-lab-deep [&_:is(h1,h2,h3)]:font-lab">
      <header className="mx-auto flex h-21 max-w-6xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <LabMark className="size-8" />
          <span className="text-xl font-semibold">{APP_NAME}</span>
        </Link>
        <Link to="/" className="flex items-center gap-2 text-sm font-medium text-lab-muted hover:text-lab-deep">
          <ArrowLeft className="size-4" aria-hidden />
          Back to home
        </Link>
      </header>

      <main className="grid min-h-[calc(100vh-5.25rem)] md:grid-cols-2">
        <Aside />
        <div className="flex items-center justify-center px-6 py-10 md:px-12">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <p className="text-sm font-semibold text-lab-blue">START LEARNING</p>
              <h1 className="mt-2 text-4xl font-semibold tracking-tight">Create your account</h1>
              <p className="mt-2 text-lab-muted">
                Takes a minute. Your lessons and progress stay on this device.
              </p>
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-lab-muted">Continue with</p>
              <div className="grid grid-cols-3 gap-2">
                {SOCIAL.map((social) => (
                  <Button key={social.id} variant="outline" className="rounded-full border-lab-tint bg-white normal-case" disabled={busy} onClick={() => run(() => socialSignIn(social.id))}>
                    {social.label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="my-6 flex items-center gap-3 text-sm text-lab-muted">
              <div className="h-px flex-1 bg-lab-tint" /> or use email <div className="h-px flex-1 bg-lab-tint" />
            </div>

            <form className="space-y-4" onSubmit={(event) => {
              event.preventDefault();
              run(() => signUp(name, email, password));
            }}>
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" autoComplete="name" className="h-11 rounded-full border-lab-tint bg-white px-4" value={name} onChange={(event) => setName(event.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" autoComplete="email" className="h-11 rounded-full border-lab-tint bg-white px-4" required value={email} onChange={(event) => setEmail(event.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" required minLength={6}
                       className="h-11 rounded-full border-lab-tint bg-white px-4"
                       autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />
                <p className="text-xs text-lab-muted">At least 6 characters.</p>
              </div>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="h-12 w-full rounded-full bg-lab-sun text-sm text-lab-deep normal-case tracking-normal hover:brightness-95" disabled={busy}>
                {busy ? "Working..." : "Create account"}
              </Button>
            </form>

            <Link to="/login" className="mt-6 block text-sm font-medium underline underline-offset-4">
              Already have an account? Log in
            </Link>
            <p className="mt-8 border-t border-lab-tint pt-5 text-xs text-lab-muted">
              Demo build: accounts are stored on this device only.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
