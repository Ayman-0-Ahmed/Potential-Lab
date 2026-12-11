import { useEffect, useRef, useState } from "react";
import { Ear, Play, Square, Volume2 } from "lucide-react";
import { canSpeak, rowTones, speak, stopAudio } from "@/lib/audio";
import { evalCircuit, evalGate, truthTable, type Bit, type CircuitLayout, type GateId } from "@/lib/logic";
import { cn } from "@/lib/utils";
import { TruthTable } from "./Circuit";
import { Block } from "./shared";
import { BTN, BTN_OUTLINE, BTN_PRIMARY } from "./ui";

const word = (n: Bit | null) => (n ? "one" : "zero");

/** Read-aloud player with a transcript. Falls back to the transcript when the browser cannot speak. */
export function Narrator({ script, label }: { script: string; label: string }) {
  const [playing, setPlaying] = useState(false);
  const run = useRef(0);
  const speaks = canSpeak();
  useEffect(() => () => stopAudio(), []);

  async function toggle() {
    if (playing) { run.current++; stopAudio(); setPlaying(false); return; }
    const id = ++run.current;
    setPlaying(true);
    await speak(script);
    if (run.current === id) setPlaying(false);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4 rounded-2xl bg-lab-sky p-4">
        <button type="button" onClick={toggle} disabled={!speaks} aria-label={`${playing ? "Stop" : "Play"}: ${label}`}
                className="flex size-12 shrink-0 items-center justify-center rounded-full bg-listen text-white hover:bg-listen-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lab-blue disabled:opacity-40">
          {playing ? <Square className="size-5 fill-current" aria-hidden /> : <Play className="size-5 fill-current" aria-hidden />}
        </button>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{label}</p>
          <p className="text-sm text-lab-muted" role="status">{!speaks ? "This browser cannot read aloud. Use the transcript." : playing ? "Playing…" : "Uses a voice installed on this device, so it works offline."}</p>
        </div>
        <div className="hidden h-8 items-center gap-[3px] sm:flex" aria-hidden>
          {Array.from({ length: 14 }, (_, i) => <span key={i} className={cn("w-1 rounded-full bg-listen", playing && "wave-bar")} style={{ height: `${30 + ((i * 41) % 70)}%`, animationDelay: `${(i % 7) * 90}ms` }} />)}
        </div>
      </div>
      <details open={!speaks} className="rounded-2xl border-2 border-lab-tint px-4 py-3">
        <summary className="cursor-pointer font-medium">Transcript</summary>
        <p className="mt-2 max-w-prose leading-relaxed text-lab-muted">{script}</p>
      </details>
    </div>
  );
}

/** Hear the truth table: high beep = 1, low beep = 0, or spoken words. */
export function Sonify({ gate }: { gate: GateId }) {
  const rows = truthTable(gate);
  const [active, setActive] = useState<number | null>(null);
  const [mode, setMode] = useState<"tones" | "words" | null>(null);
  const run = useRef(0);
  const two = rows[0].b !== null;
  useEffect(() => () => stopAudio(), []);

  async function tones() {
    const id = ++run.current; setMode("tones");
    await rowTones(rows, (i) => { if (run.current === id) setActive(i < 0 ? null : i); });
    if (run.current === id) { setMode(null); setActive(null); }
  }
  async function words() {
    const id = ++run.current; setMode("words");
    for (let i = 0; i < rows.length; i++) {
      if (run.current !== id) return;
      setActive(i);
      const r = rows[i];
      await speak(`A is ${word(r.a)}.${two ? ` B is ${word(r.b)}.` : ""} The output is ${word(r.out)}.`, { rate: 0.9 });
      await new Promise((res) => setTimeout(res, 350));
    }
    if (run.current === id) { setMode(null); setActive(null); }
  }
  function stop() { run.current++; stopAudio(); setMode(null); setActive(null); }

  return (
    <Block title="Hear the truth table">
      <p className="max-w-prose text-sm text-lab-muted">
        <Ear className="mr-1 inline size-4 align-text-bottom" aria-hidden />
        High beep means 1, low beep means 0. You hear A{two ? ", then B" : ""}, and then a longer, buzzier beep for the output Q.
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={BTN_PRIMARY} onClick={tones} disabled={mode === "tones"}><Volume2 className="size-4" aria-hidden /> Play as beeps</button>
        <button type="button" className={BTN_OUTLINE} onClick={words} disabled={mode === "words" || !canSpeak()}>Say it in words</button>
        {mode && <button type="button" className={BTN_OUTLINE} onClick={stop}><Square className="size-4 fill-current" aria-hidden /> Stop</button>}
      </div>
      <TruthTable rows={rows} gate={gate} highlight={active} caption="Follow along" />
    </Block>
  );
}

/** Spoken questions: hear "A is one, B is zero, what does AND give?" and answer 0 or 1. */
export function ListenQuiz({ gate, count = 3 }: { gate: GateId; count?: number }) {
  const two = truthTable(gate)[0].b !== null;
  const [qs] = useState(() => Array.from({ length: count }, () => ({ a: (Math.random() < 0.5 ? 0 : 1) as Bit, b: (Math.random() < 0.5 ? 0 : 1) as Bit })));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<Bit | null>(null);
  const [score, setScore] = useState(0);
  useEffect(() => () => stopAudio(), []);
  const q = qs[i];
  const text = two ? `A is ${word(q?.a)}. B is ${word(q?.b)}. What does the ${gate === "XOR" ? "X-OR" : gate} gate output?` : `A is ${word(q?.a)}. What does the ${gate === "BUF" ? "wire" : gate} gate output?`;
  const right = q ? evalGate(gate, q.a, q.b) : 0;
  const finished = i >= count;

  function pick(v: Bit) { if (picked !== null) return; setPicked(v); if (v === right) setScore((s) => s + 1); }
  function next() { setPicked(null); setI((n) => n + 1); }
  function replay() { void speak(text, { rate: 0.9 }); }

  return (
    <Block title="Listen and answer">
      {finished ? (
        <p role="status" className="font-medium">You got {score} of {count}. {score === count ? "Your ear for this gate is solid." : "Replay the beeps above, then try the quiz again."}</p>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className={BTN_PRIMARY} onClick={replay} disabled={!canSpeak()}><Volume2 className="size-4" aria-hidden /> Hear question {i + 1} of {count}</button>
            <span className="text-sm text-lab-muted">Then choose the output.</span>
          </div>
          <div className="flex gap-3" role="group" aria-label="Your answer">
            {([0, 1] as Bit[]).map((v) => (
              <button key={v} type="button" onClick={() => pick(v)} aria-pressed={picked === v}
                      className={cn(BTN, "size-14 border-2 text-xl", picked === null ? "border-lab-tint bg-white hover:border-lab-blue" : v === right ? "border-lab-blue bg-lab-blue text-white" : picked === v ? "border-destructive bg-white" : "border-lab-tint bg-white opacity-60")}>{v}</button>
            ))}
          </div>
          <div role="status" className="min-h-6 text-sm">
            {picked !== null && <p className="font-medium">{picked === right ? "Correct." : `Not quite. The answer is ${right}.`} <button type="button" className="underline underline-offset-4" onClick={next}>{i + 1 < count ? "Next question" : "See score"}</button></p>}
          </div>
          <details className="text-sm text-lab-muted"><summary className="cursor-pointer">Can't play sound? Show the question</summary><p className="mt-1">{text}</p></details>
        </div>
      )}
    </Block>
  );
}

/** Speak every input combination of a circuit and what it outputs. */
export function CircuitSpoken({ layout }: { layout: CircuitLayout }) {
  const ins = layout.nodes.filter((n) => n.kind === "in");
  const outs = layout.nodes.filter((n) => n.kind === "out");
  const [line, setLine] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const run = useRef(0);
  useEffect(() => () => stopAudio(), []);

  async function play() {
    const id = ++run.current; setPlaying(true);
    for (let m = 0; m < 1 << ins.length; m++) {
      if (run.current !== id) return;
      const env = Object.fromEntries(ins.map((n, k) => [n.id, ((m >> (ins.length - 1 - k)) & 1) as Bit]));
      const v = evalCircuit(layout.nodes, env);
      const text = `${ins.map((n) => `${n.label} is ${word(env[n.id])}`).join(". ")}. ${outs.map((o) => `${o.label} is ${word(v[o.id])}`).join(". ")}.`;
      setLine(text);
      await speak(text, { rate: 0.9 });
      await new Promise((r) => setTimeout(r, 300));
    }
    if (run.current === id) { setPlaying(false); setLine(null); }
  }
  function stop() { run.current++; stopAudio(); setPlaying(false); setLine(null); }

  return (
    <Block title="Hear every combination">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={BTN_PRIMARY} onClick={play} disabled={playing || !canSpeak()}><Volume2 className="size-4" aria-hidden /> Say them all ({1 << ins.length})</button>
        {playing && <button type="button" className={BTN_OUTLINE} onClick={stop}><Square className="size-4 fill-current" aria-hidden /> Stop</button>}
      </div>
      <p className="min-h-6 text-sm text-lab-muted" role="status">{line}</p>
    </Block>
  );
}
