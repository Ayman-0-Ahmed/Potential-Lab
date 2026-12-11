import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Check, X } from "lucide-react";
import { useAuth } from "@/store/auth";
import { APP_NAME } from "@/lib/modes";
import type { VisualRound } from "@/lib/db";
import { LabMark } from "@/components/illustrations";
import { ICON_IDS, TEST_ICONS } from "@/data/testIcons";
import TestIconArt from "@/components/TestIconArt";
import {
  ROUNDS, SEQ_LEN, STUDY_MS, buildTray, describeScore, overallScore, pickSequence, scoreRound, shuffle,
} from "@/lib/visualTest";

// Demo helper: shows a "skip the 30 second wait" button. Set to false for a real release.
const DEBUG = true;

const SHUFFLE_STEPS = 6;  // how many times the tiles swap places
const SHUFFLE_MS = 420;   // duration of each swap (matches the CSS transition below)

const CTA = "inline-flex h-12 items-center justify-center rounded-full bg-lab-sun px-8 text-base font-semibold text-lab-deep hover:brightness-95 disabled:opacity-50 disabled:hover:brightness-100";
const labelOf = (id: string | null) => TEST_ICONS.find((i) => i.id === id)?.label ?? "Empty slot";

/* ---------- shared frame ---------- */

function Shell({ step, children }: { step: number; children: ReactNode }) {
  const total = ROUNDS * 2 + 1; // 3 study + 3 recall + results
  return (
    <div className="min-h-screen bg-lab-sky font-lab text-lab-deep [&_:is(h1,h2,h3)]:font-lab">
      <header className="mx-auto flex h-20 max-w-4xl items-center justify-between px-6">
        <span className="flex items-center gap-2.5">
          <LabMark className="size-8" /><span className="text-xl font-semibold">{APP_NAME}</span>
        </span>
        <Link to="/dashboard" className="text-sm font-medium text-lab-muted underline underline-offset-4 hover:text-lab-deep">
          Exit test
        </Link>
      </header>
      <main className="mx-auto max-w-3xl px-6 pb-16">
        <div className="mb-8 flex gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1}
             aria-label="Test progress">
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full ${i < step ? "bg-lab-blue" : i === step ? "bg-lab-mid" : "bg-lab-tint"}`} />
          ))}
        </div>
        {children}
      </main>
    </div>
  );
}

/* ---------- study: shuffle animation + 30 second timer ---------- */

function StudyRound({ round, sequence, onDone }: { round: number; sequence: string[]; onDone: () => void }) {
  const identity = useMemo(() => sequence.map((_, i) => i), [sequence]);
  const [stage, setStage] = useState<"ready" | "shuffling" | "memorise">("ready");
  const [slots, setSlots] = useState<number[]>(identity); // slots[i] = grid slot currently holding sequence item i
  const [endAt, setEndAt] = useState<number | null>(null);
  const [left, setLeft] = useState(STUDY_MS);
  const timers = useRef<number[]>([]);
  const doneRef = useRef(onDone);
  useEffect(() => { doneRef.current = onDone; });
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  // 30 second countdown, measured against a fixed end time so tab throttling can't stretch it.
  useEffect(() => {
    if (endAt === null) return;
    const id = window.setInterval(() => {
      const remaining = endAt - Date.now();
      if (remaining <= 0) { window.clearInterval(id); doneRef.current(); } else setLeft(remaining);
    }, 200);
    return () => window.clearInterval(id);
  }, [endAt]);

  function beginMemorise() { setEndAt(Date.now() + STUDY_MS); setStage("memorise"); }

  function start() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setSlots(identity); beginMemorise(); return; }
    setStage("shuffling");
    for (let step = 0; step < SHUFFLE_STEPS; step++) {
      timers.current.push(window.setTimeout(() => setSlots(shuffle(identity)), step * SHUFFLE_MS));
    }
    // Final move: every tile glides into its true position, then the clock starts.
    timers.current.push(window.setTimeout(() => setSlots(identity), SHUFFLE_STEPS * SHUFFLE_MS));
    timers.current.push(window.setTimeout(beginMemorise, SHUFFLE_STEPS * SHUFFLE_MS + 600));
  }

  function skip() { timers.current.forEach(window.clearTimeout); onDone(); }

  const seconds = Math.ceil(left / 1000);
  return (
    <section aria-live="polite">
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Sequence {round + 1} of {ROUNDS}</h1>
      <p className="mt-2 min-h-12 max-w-xl text-lab-muted">
        {stage === "ready" && `Eight pictures will shuffle into a new order. When they settle you get ${STUDY_MS / 1000} seconds to memorise it.`}
        {stage === "shuffling" && "Shuffling..."}
        {stage === "memorise" && "Memorise the order: left to right, top to bottom. The numbers show each position."}
      </p>

      <div className="relative mx-auto mt-6 aspect-[2/1] w-full max-w-2xl">
        <div className="absolute inset-0 grid grid-cols-4 grid-rows-2">
          {sequence.map((_, i) => (
            <div key={i} className="p-1.5 sm:p-2"><div className="size-full rounded-2xl bg-lab-tint/60" /></div>
          ))}
        </div>
        {stage !== "ready" && sequence.map((id, i) => {
          const s = slots[i];
          return (
            <div key={id} data-icon={id} className="absolute left-0 top-0 h-1/2 w-1/4 p-1.5 transition-transform duration-[420ms] ease-in-out motion-reduce:transition-none sm:p-2"
                 style={{ transform: `translate(${(s % 4) * 100}%, ${Math.floor(s / 4) * 100}%)` }}>
              <div className="relative flex size-full items-center justify-center rounded-2xl border-2 border-lab-tint bg-white shadow-sm">
                <span className="absolute left-2 top-1 text-xs font-semibold tabular-nums text-lab-muted">{s + 1}</span>
                <TestIconArt id={id} className="size-4/5" animated />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mx-auto mt-8 max-w-2xl">
        {stage === "ready" && <button type="button" className={CTA} onClick={start}>Start sequence {round + 1}</button>}
        {stage === "memorise" && (
          <div>
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-lab-muted">Time left</span>
              <span className="text-3xl font-semibold tabular-nums">{seconds}s</span>
            </div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-lab-tint">
              <div className="h-full rounded-full bg-lab-blue transition-[width] duration-200 ease-linear" style={{ width: `${(left / STUDY_MS) * 100}%` }} />
            </div>
          </div>
        )}
        {DEBUG && stage !== "ready" && (
          <button type="button" onClick={skip}
                  className="mt-6 rounded-full border-2 border-dashed border-lab-mid px-4 py-2 text-sm font-medium text-lab-muted hover:text-lab-deep">
            Debug: skip the wait
          </button>
        )}
      </div>
    </section>
  );
}

/* ---------- recall: rebuild each sequence from memory ---------- */

function RecallRound({ round, shown, onSubmit }: { round: number; shown: string[]; onSubmit: (answer: (string | null)[]) => void }) {
  const [tray] = useState(() => buildTray(shown, ICON_IDS));
  const [placed, setPlaced] = useState<(string | null)[]>(() => Array(SEQ_LEN).fill(null));
  const nextEmpty = placed.indexOf(null);

  const place = (id: string) => {
    if (nextEmpty === -1 || placed.includes(id)) return;
    setPlaced((p) => p.map((v, i) => (i === nextEmpty ? id : v)));
  };
  const clearSlot = (i: number) => setPlaced((p) => p.map((v, k) => (k === i ? null : v)));

  return (
    <section>
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Rebuild sequence {round + 1}</h1>
      <p className="mt-2 max-w-xl text-lab-muted">
        Tap pictures to fill the slots in the order you saw them. Tap a filled slot to take its picture back.
        The tray also holds {tray.length - SEQ_LEN} pictures that were not in this sequence.
      </p>

      <div className="mt-5 grid max-w-md grid-cols-4 gap-2" aria-label="Your sequence">
        {placed.map((id, i) => (
          <button key={i} type="button" disabled={!id} onClick={() => clearSlot(i)} aria-label={`Slot ${i + 1}: ${labelOf(id)}`}
                  className={`relative flex aspect-square items-center justify-center rounded-2xl border-2 ${
                    id ? "border-lab-tint bg-white shadow-sm hover:border-lab-mid"
                       : i === nextEmpty ? "border-dashed border-lab-blue bg-white/60" : "border-dashed border-lab-tint bg-lab-tint/40"}`}>
            <span className="absolute left-2 top-1 text-xs font-semibold tabular-nums text-lab-muted">{i + 1}</span>
            {id && <TestIconArt id={id} className="size-4/5" />}
          </button>
        ))}
      </div>

      <p className="mb-2 mt-6 text-sm font-medium text-lab-muted">Pictures to choose from</p>
      <div className="grid max-w-xl grid-cols-6 gap-2">
        {tray.map((id) => {
          const used = placed.includes(id);
          return (
            <button key={id} type="button" disabled={used} onClick={() => place(id)} aria-label={labelOf(id)}
                    className={`aspect-square rounded-xl border-2 p-1 ${used ? "border-transparent bg-lab-tint/40 opacity-30" : "border-lab-tint bg-white hover:border-lab-blue"}`}>
              <TestIconArt id={id} className="size-full" />
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-5">
        <button type="button" className={CTA} disabled={nextEmpty !== -1} onClick={() => onSubmit(placed)}>
          {round < ROUNDS - 1 ? "Check and continue" : "See my results"}
        </button>
        <button type="button" onClick={() => setPlaced(Array(SEQ_LEN).fill(null))}
                className="text-sm font-medium text-lab-muted underline underline-offset-4 hover:text-lab-deep">
          Clear all
        </button>
      </div>
    </section>
  );
}

/* ---------- results ---------- */

function MiniRow({ ids, marks }: { ids: (string | null)[]; marks?: boolean[] }) {
  return (
    <div className="flex gap-1.5">
      {ids.map((id, i) => (
        <span key={i} title={labelOf(id)}
              className={`relative flex size-10 items-center justify-center rounded-xl border-2 bg-white sm:size-12 ${
                marks ? (marks[i] ? "border-lab-blue" : "border-dashed border-lab-mid") : "border-lab-tint"}`}>
          {id && <TestIconArt id={id} className="size-4/5" />}
          {marks && (
            <span className={`absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full text-white ${marks[i] ? "bg-lab-blue" : "bg-lab-mid"}`}>
              {marks[i] ? <Check className="size-3" aria-label="correct" /> : <X className="size-3" aria-label="incorrect" />}
            </span>
          )}
        </span>
      ))}
    </div>
  );
}

function Results({ rounds, score, onRetake }: { rounds: VisualRound[]; score: number; onRetake: () => void }) {
  const items = Math.round((rounds.reduce((n, r) => n + r.itemsRecalled, 0) / rounds.length / SEQ_LEN) * 100);
  return (
    <section>
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Your visual memory result</h1>
      <div className="mt-6 flex flex-wrap items-end gap-x-10 gap-y-3 rounded-3xl bg-lab-blue p-6 text-white md:p-8">
        <div>
          <p className="text-6xl font-semibold tabular-nums">{score}%</p>
          <p className="mt-1 text-white/85">pictures placed in the exact right spot</p>
        </div>
        <div>
          <p className="text-3xl font-semibold tabular-nums">{items}%</p>
          <p className="mt-1 text-white/85">pictures remembered at all</p>
        </div>
      </div>
      <p className="mt-5 max-w-xl text-lg leading-relaxed">{describeScore(score)}</p>
      <p className="mt-2 max-w-xl text-sm text-lab-muted">
        This is a snapshot of how well you remembered picture sequences today, not a fixed learning style. Auditory, reading and hands-on tests will follow.
      </p>

      <div className="mt-8 space-y-6">
        {rounds.map((r, n) => (
          <div key={n} className="rounded-2xl border border-lab-tint bg-white p-4 md:p-5">
            <p className="font-semibold">
              Sequence {n + 1}: {r.positionsCorrect}/{SEQ_LEN} in place, {r.itemsRecalled}/{SEQ_LEN} remembered
            </p>
            <p className="mb-1.5 mt-3 text-xs font-medium text-lab-muted">What you placed</p>
            <MiniRow ids={r.answer} marks={r.shown.map((id, i) => r.answer[i] === id)} />
            <p className="mb-1.5 mt-3 text-xs font-medium text-lab-muted">The real order</p>
            <MiniRow ids={r.shown} />
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-5">
        <Link to="/dashboard" className={CTA}>Go to my dashboard</Link>
        <button type="button" onClick={onRetake} className="text-sm font-medium text-lab-muted underline underline-offset-4 hover:text-lab-deep">
          Retake the test
        </button>
      </div>
    </section>
  );
}

/* ---------- the page ---------- */

type Phase = "intro" | "study" | "recall" | "results";

export default function VisualTest() {
  const saveVisualResult = useAuth((s) => s.saveVisualResult);
  const [phase, setPhase] = useState<Phase>("intro");
  const [round, setRound] = useState(0);
  const [sequences, setSequences] = useState<string[][]>([]);
  const [answers, setAnswers] = useState<(string | null)[][]>([]);
  const saved = useRef(false);

  function start() {
    saved.current = false;
    setSequences(Array.from({ length: ROUNDS }, () => pickSequence(ICON_IDS)));
    setAnswers([]);
    setRound(0);
    setPhase("study");
  }

  function studyDone() {
    if (round < ROUNDS - 1) { setRound(round + 1); return; }
    setRound(0);
    setPhase("recall");
  }

  function recallDone(answer: (string | null)[]) {
    setAnswers([...answers, answer]);
    if (round < ROUNDS - 1) { setRound(round + 1); return; }
    setPhase("results");
  }

  const rounds: VisualRound[] = useMemo(
    () => (phase === "results" ? sequences.map((shown, i) => ({ shown, answer: answers[i], ...scoreRound(shown, answers[i]) })) : []),
    [phase, sequences, answers],
  );
  const score = overallScore(rounds);

  useEffect(() => {
    if (phase !== "results" || saved.current) return;
    saved.current = true;
    void saveVisualResult({ rounds, score, completedAt: Date.now() });
  }, [phase, rounds, score, saveVisualResult]);

  const step = phase === "intro" ? 0 : phase === "study" ? round : phase === "recall" ? ROUNDS + round : ROUNDS * 2;

  return (
    <Shell step={step}>
      {phase === "intro" && (
        <section>
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">A quick visual memory test</h1>
          <p className="mt-3 max-w-xl text-lg leading-relaxed text-lab-muted">
            You will see {ROUNDS} sequences of {SEQ_LEN} pictures. Each one shuffles into place, then you get {STUDY_MS / 1000} seconds to
            memorise the order. Afterwards you rebuild each sequence from memory.
          </p>
          <ul className="mt-6 max-w-xl list-disc space-y-2 pl-5 text-lab-muted">
            <li>It takes about five minutes.</li>
            <li>The pictures in each sequence are chosen at random, so they can repeat between sequences.</li>
            <li>Nothing is graded against anyone else. It tells you how pictures work for you today.</li>
          </ul>
          <p className="mb-2 mt-8 text-sm font-medium text-lab-muted">Every sequence is drawn from these {ICON_IDS.length} pictures</p>
          <div className="grid max-w-sm grid-cols-5 gap-2">
            {ICON_IDS.map((id) => (
              <span key={id} className="aspect-square rounded-xl border border-lab-tint bg-white p-1.5 shadow-sm">
                <TestIconArt id={id} className="size-full" animated />
              </span>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <button type="button" className={CTA} onClick={start}>Begin</button>
            <Link to="/dashboard" className="text-sm font-medium text-lab-muted underline underline-offset-4 hover:text-lab-deep">Skip for now</Link>
          </div>
        </section>
      )}
      {phase === "study" && <StudyRound key={`study-${round}`} round={round} sequence={sequences[round]} onDone={studyDone} />}
      {phase === "recall" && <RecallRound key={`recall-${round}`} round={round} shown={sequences[round]} onSubmit={recallDone} />}
      {phase === "results" && <Results rounds={rounds} score={score} onRetake={start} />}
    </Shell>
  );
}
