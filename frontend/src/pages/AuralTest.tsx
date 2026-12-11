import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Check, Headphones, Volume2, X } from "lucide-react";
import { useAuth } from "@/store/auth";
import { APP_NAME } from "@/lib/modes";
import type { AuralRound } from "@/lib/db";
import { LabMark } from "@/components/illustrations";
import { canSpeak, speak, speakTimed, stopAudio } from "@/lib/audio";
import {
  AURAL_LEN, AURAL_ROUNDS, DIGIT_EVERY_MS, DIGIT_WORDS, describeAural, overallAuralScore, pickDigits, scoreDigits,
} from "@/lib/auralTest";
import { cn } from "@/lib/utils";

// Demo helper, same switch as the visual test: shows the spoken digits and a "skip listening" button.
// Set to false for a real release.
const DEBUG = true;

const CTA = "inline-flex h-12 items-center justify-center rounded-full bg-lab-sun px-8 text-base font-semibold text-lab-deep hover:brightness-95 disabled:opacity-50 disabled:hover:brightness-100";
const LINK = "text-sm font-medium text-lab-muted underline underline-offset-4 hover:text-lab-deep";

/* ---------- shared frame ---------- */

function Shell({ step, children }: { step: number; children: ReactNode }) {
  const total = AURAL_ROUNDS * 2 + 1; // listen + write per round, then results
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

/* ---------- listen: digits are spoken once, never shown ---------- */

function ListenRound({ round, digits, onDone }: { round: number; digits: number[]; onDone: () => void }) {
  const [stage, setStage] = useState<"ready" | "playing" | "failed">("ready");
  const [heard, setHeard] = useState(0);
  const doneRef = useRef(onDone);
  const alive = useRef(true);
  useEffect(() => { doneRef.current = onDone; });
  useEffect(() => { alive.current = true; return () => { alive.current = false; stopAudio(); }; }, []);

  async function play() {
    setStage("playing"); setHeard(0);
    try {
      await speakTimed(digits.map((d) => DIGIT_WORDS[d]), DIGIT_EVERY_MS, (i) => setHeard(i + 1));
      if (alive.current) doneRef.current();   // not when it was cancelled by skip or by leaving the page
    } catch { if (alive.current) setStage("failed"); }
  }
  function skip() { alive.current = false; stopAudio(); onDone(); }

  return (
    <section aria-live="polite">
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Listen to sequence {round + 1}</h1>
      <p className="mt-2 max-w-xl text-lab-muted">
        You will hear {AURAL_LEN} digits, one per second. It plays <strong className="text-lab-deep">once</strong>. Do not write anything yet. When it ends, type them in order.
      </p>

      <div className="mt-8 flex flex-col items-center rounded-3xl bg-white p-8 ring-1 ring-lab-tint">
        <div className="relative flex size-28 items-center justify-center">
          {stage === "playing" && <span className="absolute inset-0 animate-ping rounded-full bg-listen/20 motion-reduce:animate-none" aria-hidden />}
          <span className="relative flex size-24 items-center justify-center rounded-full bg-listen text-white"><Volume2 className="size-10" aria-hidden /></span>
        </div>
        <div className="mt-6 flex gap-2" aria-hidden>
          {digits.map((_, i) => <span key={i} className={cn("size-3.5 rounded-full transition-colors", i < heard ? "bg-listen" : "bg-lab-tint")} />)}
        </div>
        <p className="mt-4 text-lg font-medium" role="status">
          {stage === "ready" ? "Ready when you are." : stage === "playing" ? "Listening…" : "The sound could not play."}
        </p>
        {stage === "ready" && <button type="button" className={cn(CTA, "mt-5")} onClick={play}>Play sequence {round + 1}</button>}
        {stage === "failed" && (
          <div className="mt-4 text-center">
            <p className="max-w-sm text-sm text-lab-muted">Check your volume and that nothing else is using the speaker, then try again. This sequence will restart.</p>
            <button type="button" className={cn(CTA, "mt-4")} onClick={play}>Try again</button>
          </div>
        )}
      </div>

      {DEBUG && (
        <p className="mt-4 text-sm text-lab-muted">
          Debug: <span className="font-mono tabular-nums">{digits.join(" ")}</span>{" "}
          <button type="button" onClick={skip} className="ml-2 underline underline-offset-4">skip listening</button>
        </p>
      )}
    </section>
  );
}

/* ---------- write: type the digits back ---------- */

function WriteRound({ round, onSubmit }: { round: number; onSubmit: (answer: (number | null)[]) => void }) {
  const [vals, setVals] = useState<string[]>(() => Array(AURAL_LEN).fill(""));
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  useEffect(() => { refs.current[0]?.focus(); }, []);

  const focus = (i: number) => refs.current[Math.max(0, Math.min(AURAL_LEN - 1, i))]?.focus();
  const set = (i: number, v: string) => setVals((p) => p.map((x, k) => (k === i ? v : x)));

  function onChange(i: number, raw: string) {
    const d = raw.replace(/\D/g, "").slice(-1);
    set(i, d);
    if (d && i < AURAL_LEN - 1) focus(i + 1);
  }
  function onKey(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !vals[i]) { e.preventDefault(); set(Math.max(0, i - 1), ""); focus(i - 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); focus(i - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); focus(i + 1); }
    else if (e.key === "Enter") onSubmit(vals.map((v) => (v === "" ? null : Number(v))));
  }
  function onPaste(e: React.ClipboardEvent) {
    const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, AURAL_LEN);
    if (!digits) return;
    e.preventDefault();
    setVals(Array.from({ length: AURAL_LEN }, (_, k) => digits[k] ?? ""));
    focus(Math.min(digits.length, AURAL_LEN - 1));
  }

  return (
    <section>
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Write sequence {round + 1}</h1>
      <p className="mt-2 max-w-xl text-lab-muted">
        Type the digits in the order you heard them. If you missed one, leave the box empty and carry on, so later digits stay in the right place.
      </p>
      <div className="mt-6 flex gap-2 sm:gap-3" role="group" aria-label="Your digits" onPaste={onPaste}>
        {vals.map((v, i) => (
          <div key={i} className="relative">
            <span className="absolute left-1.5 top-0.5 text-[10px] font-semibold tabular-nums text-lab-muted" aria-hidden>{i + 1}</span>
            <input ref={(el) => { refs.current[i] = el; }} value={v} inputMode="numeric" pattern="[0-9]" autoComplete="off" maxLength={2}
                   aria-label={`Digit ${i + 1} of ${AURAL_LEN}`} onChange={(e) => onChange(i, e.target.value)} onKeyDown={(e) => onKey(i, e)} onFocus={(e) => e.target.select()}
                   className={cn("size-12 rounded-2xl border-2 bg-white text-center text-2xl font-semibold tabular-nums outline-none sm:size-14", v ? "border-lab-blue" : "border-lab-tint focus-visible:border-lab-blue")} />
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-5">
        <button type="button" className={CTA} onClick={() => onSubmit(vals.map((v) => (v === "" ? null : Number(v))))}>
          {round < AURAL_ROUNDS - 1 ? "Check and continue" : "See my results"}
        </button>
        <button type="button" className={LINK} onClick={() => { setVals(Array(AURAL_LEN).fill("")); focus(0); }}>Clear all</button>
      </div>
    </section>
  );
}

/* ---------- results ---------- */

function DigitRow({ digits, marks }: { digits: (number | null)[]; marks?: boolean[] }) {
  return (
    <div className="flex gap-1.5">
      {digits.map((d, i) => (
        <span key={i} className={cn("relative flex size-10 items-center justify-center rounded-xl border-2 bg-white text-lg font-semibold tabular-nums sm:size-12", marks ? (marks[i] ? "border-lab-blue" : "border-dashed border-lab-mid") : "border-lab-tint")}>
          {d ?? <span className="text-lab-muted">–</span>}
          {marks && (
            <span className={cn("absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full text-white", marks[i] ? "bg-lab-blue" : "bg-lab-mid")}>
              {marks[i] ? <Check className="size-3" aria-label="correct" /> : <X className="size-3" aria-label="incorrect" />}
            </span>
          )}
        </span>
      ))}
    </div>
  );
}

function Results({ rounds, score, onRetake }: { rounds: AuralRound[]; score: number; onRetake: () => void }) {
  const items = Math.round((rounds.reduce((n, r) => n + r.itemsRecalled / r.shown.length, 0) / rounds.length) * 100);
  return (
    <section>
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Your auditory memory result</h1>
      <div className="mt-6 flex flex-wrap items-end gap-x-10 gap-y-3 rounded-3xl bg-lab-blue p-6 text-white md:p-8">
        <div><p className="text-6xl font-semibold tabular-nums">{score}%</p><p className="mt-1 text-white/85">digits typed in the exact right place</p></div>
        <div><p className="text-3xl font-semibold tabular-nums">{items}%</p><p className="mt-1 text-white/85">digits remembered at all</p></div>
      </div>
      <p className="mt-5 max-w-xl text-lg leading-relaxed">{describeAural(score)}</p>
      <p className="mt-2 max-w-xl text-sm text-lab-muted">
        This is a snapshot of how well you remembered spoken digits today, not a fixed learning style. It now feeds your VARK index.
      </p>

      <div className="mt-8 space-y-6">
        {rounds.map((r, n) => (
          <div key={n} className="rounded-2xl border border-lab-tint bg-white p-4 md:p-5">
            <p className="font-semibold">Sequence {n + 1}: {r.positionsCorrect}/{r.shown.length} in place, {r.itemsRecalled}/{r.shown.length} remembered</p>
            <p className="mb-1.5 mt-3 text-xs font-medium text-lab-muted">What you typed</p>
            <DigitRow digits={r.answer} marks={r.shown.map((d, i) => r.answer[i] === d)} />
            <p className="mb-1.5 mt-3 text-xs font-medium text-lab-muted">What was said</p>
            <DigitRow digits={r.shown} />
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

type Phase = "intro" | "listen" | "write" | "results";

export default function AuralTest() {
  const saveAuralResult = useAuth((s) => s.saveAuralResult);
  const [phase, setPhase] = useState<Phase>("intro");
  const [round, setRound] = useState(0);
  const [sequences, setSequences] = useState<number[][]>([]);
  const [answers, setAnswers] = useState<(number | null)[][]>([]);
  const [soundOk, setSoundOk] = useState(false);
  const saved = useRef(false);
  const speaks = canSpeak();

  function start() {
    saved.current = false; stopAudio();
    setSequences(Array.from({ length: AURAL_ROUNDS }, () => pickDigits()));
    setAnswers([]); setRound(0); setPhase("listen");
  }
  function listenDone() { setPhase("write"); }
  function writeDone(answer: (number | null)[]) {
    setAnswers((a) => [...a, answer]);
    if (round < AURAL_ROUNDS - 1) { setRound(round + 1); setPhase("listen"); return; }
    setPhase("results");
  }

  const rounds: AuralRound[] = useMemo(
    () => (phase === "results" ? sequences.map((shown, i) => ({ shown, answer: answers[i], ...scoreDigits(shown, answers[i]) })) : []),
    [phase, sequences, answers],
  );
  const score = overallAuralScore(rounds);

  useEffect(() => {
    if (phase !== "results" || saved.current) return;
    saved.current = true;
    void saveAuralResult({ rounds, score, completedAt: Date.now() });
  }, [phase, rounds, score, saveAuralResult]);

  const step = phase === "intro" ? 0 : phase === "results" ? AURAL_ROUNDS * 2 : round * 2 + (phase === "write" ? 1 : 0);

  return (
    <Shell step={step}>
      {phase === "intro" && (
        <section>
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">A quick auditory memory test</h1>
          <p className="mt-3 max-w-xl text-lg leading-relaxed text-lab-muted">
            You will hear {AURAL_ROUNDS} sequences of {AURAL_LEN} digits, spoken one per second. After each one, type the digits back in order.
          </p>
          <ul className="mt-6 max-w-xl list-disc space-y-2 pl-5 text-lab-muted">
            <li>Find a quiet place. Headphones help.</li>
            <li>Each sequence plays once, so get ready before you press play.</li>
            <li>The digits are random, so they can repeat between sequences.</li>
            <li>It takes about five minutes. Nothing is graded against anyone else.</li>
          </ul>

          <div className="mt-6 max-w-xl rounded-2xl border border-lab-tint bg-white p-5">
            <p className="flex items-center gap-2 font-semibold"><Headphones className="size-5 text-listen-ink" aria-hidden /> Sound check</p>
            {speaks ? (
              <>
                <p className="mt-1 text-sm text-lab-muted">Play the sample and make sure you can hear it clearly.</p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <button type="button" onClick={() => void speak("Testing. One, two, three.")} className="inline-flex h-10 items-center gap-2 rounded-full border-2 border-lab-tint px-4 text-sm font-semibold hover:border-lab-blue">
                    <Volume2 className="size-4" aria-hidden /> Play sample
                  </button>
                  <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                    <input type="checkbox" checked={soundOk} onChange={(e) => setSoundOk(e.target.checked)} className="size-4 accent-lab-blue" /> I can hear it clearly
                  </label>
                </div>
              </>
            ) : (
              <p role="alert" className="mt-1 text-sm text-destructive">This browser cannot speak aloud, so the auditory test cannot run here. Try a recent Chrome, Edge, Safari or Firefox.</p>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <button type="button" className={CTA} onClick={start} disabled={!(speaks && soundOk) && !DEBUG}>Begin</button>
            <Link to="/dashboard" className={LINK}>Skip for now</Link>
          </div>
          {DEBUG && !(speaks && soundOk) && <p className="mt-3 text-sm text-lab-muted">Debug build: Begin is allowed without the sound check.</p>}
        </section>
      )}
      {phase === "listen" && <ListenRound key={`l${round}`} round={round} digits={sequences[round]} onDone={listenDone} />}
      {phase === "write" && <WriteRound key={`w${round}`} round={round} onSubmit={writeDone} />}
      {phase === "results" && <Results rounds={rounds} score={score} onRetake={start} />}
    </Shell>
  );
}
