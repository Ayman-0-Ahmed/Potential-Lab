import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Check, X } from "lucide-react";
import { useAuth } from "@/store/auth";
import { APP_NAME } from "@/lib/modes";
import type { ReadRound } from "@/lib/db";
import { LabMark } from "@/components/illustrations";
import {
  READ_ROUNDS, READ_SECONDS, describeRead, overallReadScore, parsePassage, pickPassages, recallKeys, wordsKept,
} from "@/lib/readTest";
import { cn } from "@/lib/utils";

// Demo helper, same switch as the other tests: adds a "skip reading" link and lists the key details
// while writing. Set to false for a real release.
const DEBUG = true;

const CTA = "inline-flex h-12 items-center justify-center rounded-full bg-lab-sun px-8 text-base font-semibold text-lab-deep hover:brightness-95 disabled:opacity-50 disabled:hover:brightness-100";
const LINK = "text-sm font-medium text-lab-muted underline underline-offset-4 hover:text-lab-deep";

/* ---------- shared frame ---------- */

function Shell({ step, children }: { step: number; children: ReactNode }) {
  const total = READ_ROUNDS * 2 + 1; // read + write per passage, then results
  return (
    <div className="min-h-screen bg-lab-sky font-lab text-lab-deep [&_:is(h1,h2,h3)]:font-lab">
      <header className="mx-auto flex h-20 max-w-4xl items-center justify-between px-6">
        <span className="flex items-center gap-2.5"><LabMark className="size-8" /><span className="text-xl font-semibold">{APP_NAME}</span></span>
        <Link to="/dashboard" className={LINK}>Exit test</Link>
      </header>
      <main className="mx-auto max-w-3xl px-6 pb-16">
        <div className="mb-8 flex gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1} aria-label="Test progress">
          {Array.from({ length: total }, (_, i) => <span key={i} className={cn("h-1.5 flex-1 rounded-full", i < step ? "bg-lab-blue" : i === step ? "bg-lab-mid" : "bg-lab-tint")} />)}
        </div>
        {children}
      </main>
    </div>
  );
}

/* ---------- read: the passage is shown for a fixed time, then hides ---------- */

function ReadStage({ round, text, onDone }: { round: number; text: string; onDone: (readMs: number) => void }) {
  const [stage, setStage] = useState<"ready" | "reading">("ready");
  const [left, setLeft] = useState(READ_SECONDS);
  const startedAt = useRef(0);
  const doneRef = useRef(onDone);
  useEffect(() => { doneRef.current = onDone; });

  useEffect(() => {
    if (stage !== "reading") return;
    startedAt.current = performance.now();
    const t = window.setInterval(() => {
      const elapsed = (performance.now() - startedAt.current) / 1000;
      const remaining = Math.max(0, READ_SECONDS - elapsed);
      setLeft(remaining);
      if (remaining <= 0) { window.clearInterval(t); doneRef.current(Math.round(elapsed * 1000)); }
    }, 100);
    return () => window.clearInterval(t);
  }, [stage]);

  const finishNow = () => doneRef.current(Math.round(performance.now() - startedAt.current));

  return (
    <section>
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Read passage {round + 1}</h1>
      <p className="mt-2 max-w-xl text-lab-muted">
        {stage === "ready"
          ? <>You will have <strong className="text-lab-deep">{READ_SECONDS} seconds</strong> to read a short passage. Then it disappears and you write what you remember. Pay attention to names, numbers, colours and places.</>
          : "Read it carefully. It will hide when the time is up, or sooner if you press the button."}
      </p>

      <div className="mt-8 rounded-3xl bg-white p-6 ring-1 ring-lab-tint md:p-10">
        {stage === "ready" ? (
          <div className="flex flex-col items-center py-6 text-center">
            <span className="flex size-20 items-center justify-center rounded-full bg-read/25 text-read-ink"><BookOpen className="size-9" aria-hidden /></span>
            <p className="mt-4 text-lg font-medium">Ready when you are.</p>
            <button type="button" className={cn(CTA, "mt-5")} onClick={() => setStage("reading")}>Show passage {round + 1}</button>
          </div>
        ) : (
          <>
            <p className="select-none text-2xl leading-relaxed md:text-[1.75rem] md:leading-relaxed" onCopy={(e) => e.preventDefault()}>{text}</p>
            <div className="mt-8" role="timer" aria-label={`${Math.ceil(left)} seconds left`}>
              <div className="h-2 overflow-hidden rounded-full bg-lab-tint" aria-hidden>
                <div className="h-full rounded-full bg-lab-blue" style={{ width: `${(left / READ_SECONDS) * 100}%` }} />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm tabular-nums text-lab-muted" aria-hidden>{Math.ceil(left)} s left</span>
                <button type="button" className={LINK} onClick={finishNow}>I'm done reading</button>
              </div>
            </div>
          </>
        )}
      </div>

      {DEBUG && stage === "ready" && (
        <p className="mt-4 text-sm text-lab-muted">Debug: <button type="button" className="underline underline-offset-4" onClick={() => onDone(0)}>skip reading</button></p>
      )}
    </section>
  );
}

/* ---------- write: type what you remember ---------- */

function WriteStage({ round, keywords, onSubmit }: { round: number; keywords: string[]; onSubmit: (written: string) => void }) {
  const [text, setText] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return (
    <section>
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Write passage {round + 1}</h1>
      <p className="mt-2 max-w-xl text-lab-muted">
        The passage is hidden now. Write down everything you remember, as sentences or as a list of details. Spelling does not need to be perfect.
      </p>
      <label htmlFor="written" className="mt-6 block text-sm font-semibold">What do you remember?</label>
      <textarea id="written" ref={ref} value={text} onChange={(e) => setText(e.target.value)} rows={7} spellCheck={false} autoComplete="off"
                className="mt-2 w-full resize-y rounded-2xl border-2 border-lab-tint bg-white p-4 text-lg leading-relaxed outline-none focus-visible:border-lab-blue" />
      <div className="mt-2 flex items-center justify-between text-sm text-lab-muted">
        <span className="tabular-nums">{words} {words === 1 ? "word" : "words"}</span>
        {DEBUG && <span>Debug: key details are <span className="font-mono">{keywords.join(", ")}</span></span>}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-5">
        <button type="button" className={CTA} onClick={() => onSubmit(text)}>{round < READ_ROUNDS - 1 ? "Check and continue" : "See my results"}</button>
        <button type="button" className={LINK} onClick={() => { setText(""); ref.current?.focus(); }}>Clear</button>
      </div>
    </section>
  );
}

/* ---------- results ---------- */

type Parsed = ReturnType<typeof parsePassage>;

function Marked({ segments, recalled }: { segments: Parsed["segments"]; recalled: boolean[] }) {
  return (
    <p className="text-lg leading-relaxed">
      {segments.map((s, i) => s.key === null ? <span key={i}>{s.text}</span> : (
        <span key={i} className={cn("whitespace-nowrap rounded px-1 font-semibold", recalled[s.key] ? "bg-do/20 text-do-ink underline decoration-2 underline-offset-4" : "bg-destructive/10 text-destructive underline decoration-dashed decoration-2 underline-offset-4")}>
          {s.text}
          {recalled[s.key] ? <Check className="ml-0.5 inline size-3.5 align-baseline" aria-hidden /> : <X className="ml-0.5 inline size-3.5 align-baseline" aria-hidden />}
          <span className="sr-only">{recalled[s.key] ? " (remembered)" : " (missed)"}</span>
        </span>
      ))}
    </p>
  );
}

function Results({ rounds, passages, score, onRetake }: { rounds: ReadRound[]; passages: Parsed[]; score: number; onRetake: () => void }) {
  const kept = Math.round(rounds.reduce((n, r) => n + r.wordsKept, 0) / rounds.length);
  return (
    <section>
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Your reading and writing result</h1>
      <div className="mt-6 flex flex-wrap items-end gap-x-10 gap-y-3 rounded-3xl bg-lab-blue p-6 text-white md:p-8">
        <div><p className="text-6xl font-semibold tabular-nums">{score}%</p><p className="mt-1 text-white/85">key details remembered</p></div>
        <div><p className="text-3xl font-semibold tabular-nums">{kept}%</p><p className="mt-1 text-white/85">of the wording kept in order</p></div>
      </div>
      <p className="mt-5 max-w-xl text-lg leading-relaxed">{describeRead(score)}</p>
      <p className="mt-2 max-w-xl text-sm text-lab-muted">
        This is a snapshot of how well you remembered what you read today, not a fixed learning style. It now feeds your VARK index.
      </p>

      <div className="mt-8 space-y-6">
        {rounds.map((r, n) => (
          <div key={n} className="rounded-2xl border border-lab-tint bg-white p-4 md:p-5">
            <p className="font-semibold">Passage {n + 1}: {r.recalled.filter(Boolean).length} of {r.keywords.length} details</p>
            <p className="mb-1.5 mt-3 text-xs font-medium text-lab-muted">The passage (ticked = you remembered it, crossed = you missed it)</p>
            <Marked segments={passages[n].segments} recalled={r.recalled} />
            <p className="mb-1.5 mt-4 text-xs font-medium text-lab-muted">What you wrote</p>
            <p className="whitespace-pre-wrap rounded-xl bg-lab-sky/60 p-3 text-base">{r.written.trim() || <span className="text-lab-muted">Nothing written</span>}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-5">
        <Link to="/lesson/logic-gates" className={CTA}>Open the Logic gates lesson</Link>
        <Link to="/dashboard" className={LINK}>Go to my dashboard</Link>
        <button type="button" onClick={onRetake} className={LINK}>Retake the test</button>
      </div>
    </section>
  );
}

/* ---------- the page ---------- */

type Phase = "intro" | "read" | "write" | "results";

export default function ReadTest() {
  const saveReadResult = useAuth((s) => s.saveReadResult);
  const [phase, setPhase] = useState<Phase>("intro");
  const [round, setRound] = useState(0);
  const [passages, setPassages] = useState(() => pickPassages().map(parsePassage));
  const [readMs, setReadMs] = useState<number[]>([]);
  const [written, setWritten] = useState<string[]>([]);
  const saved = useRef(false);

  function start() {
    saved.current = false;
    setPassages(pickPassages().map(parsePassage));
    setReadMs([]); setWritten([]); setRound(0); setPhase("read");
  }
  function readDone(ms: number) { setReadMs((m) => [...m, ms]); setPhase("write"); }
  function writeDone(text: string) {
    setWritten((w) => [...w, text]);
    if (round < READ_ROUNDS - 1) { setRound(round + 1); setPhase("read"); return; }
    setPhase("results");
  }

  const rounds: ReadRound[] = useMemo(
    () => phase === "results" ? passages.map((p, i) => ({
      passageId: p.id, text: p.text, keywords: p.keywords, written: written[i] ?? "", readMs: readMs[i] ?? 0,
      recalled: recallKeys(p.keywords, written[i] ?? ""), wordsKept: wordsKept(p.text, written[i] ?? ""),
    })) : [],
    [phase, passages, written, readMs],
  );
  const score = overallReadScore(rounds);

  useEffect(() => {
    if (phase !== "results" || saved.current) return;
    saved.current = true;
    void saveReadResult({ rounds, score, completedAt: Date.now() });
  }, [phase, rounds, score, saveReadResult]);

  const step = phase === "intro" ? 0 : phase === "results" ? READ_ROUNDS * 2 : round * 2 + (phase === "write" ? 1 : 0);

  return (
    <Shell step={step}>
      {phase === "intro" && (
        <section>
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">A quick reading and writing test</h1>
          <p className="mt-3 max-w-xl text-lg leading-relaxed text-lab-muted">
            You will read {READ_ROUNDS} short passages, one at a time. After each one, write down everything you can remember about it.
          </p>
          <ul className="mt-6 max-w-xl list-disc space-y-2 pl-5 text-lab-muted">
            <li>Each passage is about 25 words and stays on screen for {READ_SECONDS} seconds.</li>
            <li>The passages are invented, so you cannot rely on anything you already know.</li>
            <li>You are scored on the details you remember: names, numbers, colours and places.</li>
            <li>Typos are fine, and so is writing a number as a digit. It takes about five minutes.</li>
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <button type="button" className={CTA} onClick={start}>Begin</button>
            <Link to="/dashboard" className={LINK}>Skip for now</Link>
          </div>
        </section>
      )}
      {phase === "read" && <ReadStage key={`r${round}`} round={round} text={passages[round].text} onDone={readDone} />}
      {phase === "write" && <WriteStage key={`w${round}`} round={round} keywords={passages[round].keywords} onSubmit={writeDone} />}
      {phase === "results" && <Results rounds={rounds} passages={passages} score={score} onRetake={start} />}
    </Shell>
  );
}
