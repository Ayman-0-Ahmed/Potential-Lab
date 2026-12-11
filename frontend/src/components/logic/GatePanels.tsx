import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Trophy } from "lucide-react";
import { gateSpec, layoutCircuit, truthTable, type Bit } from "@/lib/logic";
import type { Depth } from "@/lib/vark";
import type { GateChapter } from "@/data/logicLesson";
import { cn } from "@/lib/utils";
import { Circuit, TimingDiagram, TruthTable } from "./Circuit";
import { ListenQuiz, Narrator, Sonify } from "./AudioBits";
import { Block, FillTable, WriteIt } from "./shared";
import { BTN_OUTLINE, prefersReducedMotion } from "./ui";
import { useAutoStep } from "./useAutoStep";

type Props = { ch: GateChapter; depth: Depth };

const gateName = (c: GateChapter) => (c.gate === "BUF" ? "wire" : c.gate);

/* ============ VISUAL ============ */

function GateWatch({ ch, auto }: { ch: GateChapter; auto: boolean }) {
  const rows = useMemo(() => truthTable(ch.gate), [ch.gate]);
  const layout = useMemo(() => layoutCircuit(gateSpec(ch.gate)), [ch.gate]);
  const { i, playing, setPlaying, step } = useAutoStep(rows.length, auto && !prefersReducedMotion(), 1700);
  const r = rows[i];
  return (
    <div className="grid items-center gap-6 md:grid-cols-[1fr_12rem]">
      <div className="space-y-3">
        <Circuit layout={layout} inputs={{ A: r.a, B: (r.b ?? 0) as Bit }} label={`${gateName(ch)} gate with its inputs and output`} />
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button type="button" className={BTN_OUTLINE} onClick={() => step(-1)} aria-label="Previous combination"><ChevronLeft className="size-4" aria-hidden /></button>
          <button type="button" className={BTN_OUTLINE} onClick={() => setPlaying(!playing)} aria-pressed={playing}>
            {playing ? <><Pause className="size-4" aria-hidden /> Pause</> : <><Play className="size-4" aria-hidden /> Play</>}
          </button>
          <button type="button" className={BTN_OUTLINE} onClick={() => step(1)} aria-label="Next combination"><ChevronRight className="size-4" aria-hidden /></button>
          <span className="text-sm text-lab-muted">Combination {i + 1} of {rows.length}</span>
        </div>
      </div>
      <TruthTable rows={rows} gate={ch.gate} highlight={i} />
    </div>
  );
}

export function VisualPanel({ ch, depth }: Props) {
  const rows = truthTable(ch.gate);
  const ones = rows.filter((r) => r.out === 1).length;
  return (
    <div className="space-y-6">
      <GateWatch ch={ch} auto={depth !== "light"} />
      <p className="max-w-prose text-lg"><strong>{ch.rule}</strong></p>
      {depth !== "light" && (
        <Block title="Spot the pattern">
          <p className="max-w-prose">The output is 1 in <strong>{ones} of {rows.length}</strong> rows. A lit bulb and a blue wire both mean 1. Grey means 0.</p>
        </Block>
      )}
      {depth === "deep" && (
        <>
          <Block title="Timing diagram"><TimingDiagram gate={ch.gate} />
            <p className="max-w-prose text-sm text-lab-muted">The same table drawn over time. Each column is one combination. High means 1, low means 0.</p>
          </Block>
          <Block title="In the real world"><p className="max-w-prose">{ch.analogy}</p></Block>
        </>
      )}
    </div>
  );
}

/* ============ AURAL ============ */

export function AuralPanel({ ch, depth }: Props) {
  return (
    <div className="space-y-6">
      <Narrator script={ch.narration} label={`${ch.title}: the short version`} />
      {depth !== "light" && <Sonify gate={ch.gate} />}
      {depth === "deep" && (
        <>
          <Block title="Go deeper"><Narrator script={ch.narrationDeep} label={`${ch.title}: go deeper`} /></Block>
          <Block title="Say it back"><p className="rounded-2xl bg-listen/15 px-4 py-3 text-lg font-semibold text-listen-ink">“{ch.mnemonic}”</p>
            <p className="text-sm text-lab-muted">Say this out loud three times. Rhythm and repetition help sound memory.</p></Block>
          <ListenQuiz gate={ch.gate} />
        </>
      )}
    </div>
  );
}

/* ============ READ / WRITE ============ */

export function ReadPanel({ ch, depth }: Props) {
  const rows = truthTable(ch.gate);
  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-lab-sky p-5">
        <p className="max-w-prose text-lg font-semibold">{ch.rule}</p>
        <p className="mt-2 font-mono text-base">{ch.expression}</p>
      </div>
      {depth !== "light" && (
        <Block title="Notes"><ul className="max-w-prose list-disc space-y-1.5 pl-5">{ch.notes.map((n) => <li key={n}>{n}</li>)}</ul></Block>
      )}
      <p className="max-w-prose text-lab-muted">Remember: <strong className="text-lab-deep">{ch.mnemonic}</strong></p>
      {depth !== "light" && <Block title="Write the truth table"><FillTable rows={rows} gateName={gateName(ch)} /></Block>}
      {depth === "deep" && (
        <>
          <Block title="Going further"><ul className="max-w-prose list-disc space-y-1.5 pl-5">{ch.deepNotes.map((n) => <li key={n}>{n}</li>)}</ul></Block>
          {ch.laws.length > 0 && <Block title="Laws to know"><ul className="space-y-1 font-mono text-sm">{ch.laws.map((l) => <li key={l} className="rounded-lg bg-white px-3 py-1.5">{l}</li>)}</ul></Block>}
          <Block title="Where you meet it"><p className="max-w-prose">{ch.realWorld}</p></Block>
          {ch.write && <Block title="Write the expression"><WriteIt prompt={ch.write.prompt} answer={ch.write.answer} /></Block>}
        </>
      )}
    </div>
  );
}

/* ============ KINESTHETIC ============ */

const key = (a: Bit, b: Bit | null) => `${a}${b ?? ""}`;

export function DoPanel({ ch, depth }: Props) {
  const rows = useMemo(() => truthTable(ch.gate), [ch.gate]);
  const layout = useMemo(() => layoutCircuit(gateSpec(ch.gate)), [ch.gate]);
  const two = rows[0].b !== null;
  const outFor = (a: Bit, b: Bit) => rows.find((r) => r.a === a && (r.b === null || r.b === b))!.out;
  const [inputs, setInputs] = useState<{ A: Bit; B: Bit }>({ A: 0, B: 0 });
  const [seen, setSeen] = useState<Set<string>>(() => new Set([key(0, two ? 0 : null)]));
  const [found, setFound] = useState<Set<string>>(() => new Set(outFor(0, 0) ? [key(0, two ? 0 : null)] : []));
  const targets = rows.filter((r) => r.out === 1);

  function toggle(id: string) {
    const next = { ...inputs, [id]: inputs[id as "A" | "B"] ? 0 : 1 } as { A: Bit; B: Bit };
    setInputs(next);
    const k = key(next.A, two ? next.B : null);
    setSeen((s) => new Set(s).add(k));
    if (outFor(next.A, next.B)) setFound((f) => new Set(f).add(k));
  }

  return (
    <div className="space-y-6">
      <p className="max-w-prose">Flip the switches. Watch the wires and the bulb. {depth === "light" ? "" : "Try every combination."}</p>
      <Circuit layout={layout} inputs={inputs} onToggle={toggle} label={`Interactive ${gateName(ch)} gate`} />
      {depth !== "light" && (
        <p role="status" className="text-center text-sm text-lab-muted">
          Combinations tried: <strong className="text-lab-deep">{seen.size} of {rows.length}</strong>{seen.size === rows.length && " — you have seen the whole truth table."}
        </p>
      )}
      {depth === "deep" && (
        <Block title="Challenge: light the bulb every possible way">
          <p className="max-w-prose text-sm text-lab-muted">There {targets.length === 1 ? "is 1 way" : `are ${targets.length} ways`} to make Q = 1. Find {targets.length === 1 ? "it" : "them all"}.</p>
          <ul className="flex flex-wrap gap-2">
            {targets.map((t) => {
              const done = found.has(key(t.a, t.b));
              return (
                <li key={key(t.a, t.b)} className={cn("flex items-center gap-2 rounded-full border-2 px-4 py-1.5 text-sm font-semibold tabular-nums", done ? "border-do bg-do/15 text-do-ink" : "border-dashed border-lab-mid text-lab-muted")}>
                  {done ? `A=${t.a}${two ? `, B=${t.b}` : ""}` : "Not found yet"}
                  <span className="sr-only">{done ? "found" : "not found"}</span>
                </li>
              );
            })}
          </ul>
          {targets.every((t) => found.has(key(t.a, t.b))) && <p role="status" className="flex items-center gap-2 font-medium text-do-ink"><Trophy className="size-4" aria-hidden /> Found them all.</p>}
        </Block>
      )}
    </div>
  );
}
