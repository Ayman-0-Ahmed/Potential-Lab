import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button";

const FEATURES = [
  { t: "Works offline", d: "Core features keep running with no internet." },
  { t: "Smart routing", d: "Tasks run on your device or the cloud, whichever is faster." },
  { t: "Private by default", d: "Sensitive data stays local unless you allow otherwise." },
];

export default function Onboarding() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-10 p-6 text-center">
      <div className="space-y-3 max-w-xl">
        <h1 className="text-4xl font-bold tracking-tight">Hybrid AI</h1>
        <p className="text-muted-foreground">
          Conversation, vision, OCR and speech tools that adapt to your connection.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 max-w-3xl w-full opacity-70">
        {FEATURES.map((f) => (
          <div key={f.t} className="rounded-lg border p-4 text-left">
            <div className="text-sm font-medium">{f.t}</div>
            <div className="text-xs text-muted-foreground mt-1">{f.d}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center gap-2">
        <Link to="/login" className={buttonVariants({ size: "lg", className: "px-12" })}>Log in</Link>
        <Link to="/login?mode=signup" className="text-xs text-muted-foreground underline">
          Create an account
        </Link>
      </div>
    </div>
  );
}