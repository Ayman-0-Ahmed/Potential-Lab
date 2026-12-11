import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Target } from "lucide-react";
import { bitsOf, evalCircuit, layoutCircuit, type Bit } from "@/lib/logic";
import type { Depth } from "@/lib/vark";
import type { CircuitChapter, CircuitDef } from "@/data/logicLesson";
import { cn } from "@/lib/utils";
import { Circuit } from "./Circuit";
import { CircuitSpoken, Narrator } from "./AudioBits";
import { Block, Picker, WriteIt } from "./shared";
import { BTN_OUTLINE, prefersReducedMotion } from "./ui";
import { useAutoStep } from "./useAutoStep";

type Props = { ch: CircuitChapter; depth: Depth };

function useCircuit(ch: CircuitChapter) {
  const [id, setId] = useState(ch.circuits[0].id);
  const def: CircuitDef = ch.circuits.find((c) => c.id === id) ?? ch.circuits[0];
  const layout = useMemo(() => layoutCircuit(def.spec), [def]);
  const picker = <Picker label="Choose a circuit" value={id} onChange={setId} options={ch.circuits.map((c) => ({ id: c.id, label: c.title }))} />;
  return { def, layout, picker, id };
}

/* ============ VISUAL ============ */

function WatchCircuit({ def, auto, trace }: { def: CircuitDef; auto: boolean; trace: boolean }) {
  const layout = useMemo(() => layoutCircuit(def.spec), [def]);
  const n = def.spec.inputs.length;
  const { i, playing, setPlaying, step } = useAutoStep(1 << n, auto && !prefersReducedMotion(), 1900);
  const inputs = bitsOf(i, n, def.spec.inputs);
  const v = evalCircuit(layout.nodes, inputs);
  return (
    <div className="space-y-3">
      <Circuit layout={layout} inputs={inputs} label={def.title} />
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button type="button" className={BTN_OUTLINE} onClick={() => step(-1)} aria-label="Previous combination"><ChevronLeft className="size-4" aria-hidden /></button>
        <button type="button" className={BTN_OUTLINE} onClick={() => setPlaying(!playing)} aria-pressed={playing}>
          {playing ? <><Pause className="size-4" aria-hidden /> Pause</> : <><Play className="size-4" aria-hidden /> Play</>}
        </button>
        <button type="button" className={BTN_OUTLINE} onClick={() => step(1)} aria-label="Next combination"><ChevronRight className="size-4" aria-hidden /></button>
        <span className="text-sm text-lab-muted">Combination {i + 1} of {1 << n}</span>
      </div>
      {trace && (
        <p className="text-center font-mono text-sm text-lab-muted">
          {def.spec.gates.map((g) => `${g.gate}(${g.from.join(", ")}) = ${v[g.id]}`).join("   →   ")}
        </p>
      )}
    </div>
  );
}

export function CircuitVisual({ ch, depth }: Props) {
  const { def, picker, id } = useCircuit(ch);
  return (
    <div className="space-y-5">
      {depth !== "light" && picker}
      <p className="max-w-prose">{def.blurb}</p>
      <WatchCircuit key={id} def={def} auto={depth !== "light"} trace={depth === "deep"} />
      <p className="max-w-prose text-lg"><strong>{ch.rule}</strong></p>
    </div>
  );
}

/* ============ AURAL ============ */

export function CircuitAural({ ch, depth }: Props) {
  const { layout, picker } = useCircuit(ch);
  return (
    <div className="space-y-6">
      <Narrator script={ch.narration} label={`${ch.title}: the short version`} />
      {depth !== "light" && <Block title="Pick a circuit">{picker}</Block>}
      {depth !== "light" && <CircuitSpoken layout={layout} />}
      {depth === "deep" && (
        <>
          <Block title="Go deeper"><Narrator script={ch.narrationDeep} label={`${ch.title}: go deeper`} /></Block>
          <p className="rounded-2xl bg-listen/15 px-4 py-3 text-lg font-semibold text-listen-ink">“{ch.mnemonic}”</p>
        </>
      )}
    </div>
  );
}

/* ============ READ / WRITE ============ */

export function CircuitRead({ ch, depth }: Props) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-lab-sky p-5"><p className="max-w-prose text-lg font-semibold">{ch.rule}</p></div>
      {depth !== "light" && <Block title="Notes"><ul className="max-w-prose list-disc space-y-1.5 pl-5">{ch.notes.map((n) => <li key={n}>{n}</li>)}</ul></Block>}
      <Block title="The circuits, in words and expressions">
        <ul className="space-y-3">
          {ch.circuits.map((c) => (
            <li key={c.id} className="rounded-2xl bg-white p-4">
              <p className="font-semibold">{c.title}</p>
              <p className="max-w-prose text-sm text-lab-muted">{c.blurb}</p>
              {c.expressions.map((e) => <p key={e.label} className="mt-1 font-mono text-sm">{e.label} = {e.expr}</p>)}
            </li>
          ))}
        </ul>
      </Block>
      <p className="max-w-prose text-lab-muted">Remember: <strong className="text-lab-deep">{ch.mnemonic}</strong></p>
      {depth === "deep" && (
        <>
          <Block title="Going further"><ul className="max-w-prose list-disc space-y-1.5 pl-5">{ch.deepNotes.map((n) => <li key={n}>{n}</li>)}</ul></Block>
          <Block title="Write the expressions">
            <div className="space-y-6">
              {ch.circuits.filter((c) => c.id !== "universal").flatMap((c) => c.expressions.map((e) => (
                <WriteIt key={`${c.id}-${e.label}`} prompt={`${c.title}: write the expression for ${e.label}. ${c.blurb}`} answer={e.expr} />
              )))}
            </div>
          </Block>
        </>
      )}
    </div>
  );
}

/* ============ KINESTHETIC ============ */

export function CircuitDo({ ch, depth }: Props) {
  const { def, layout, picker, id } = useCircuit(ch);
  return <PlayCircuit key={id} ch={ch} def={def} layout={layout} picker={picker} depth={depth} />;
}

function PlayCircuit({ def, layout, picker, depth }: Props & { def: CircuitDef; layout: ReturnType<typeof layoutCircuit>; picker: React.ReactNode }) {
  const [inputs, setInputs] = useState<Record<string, Bit>>(() => Object.fromEntries(def.spec.inputs.map((n) => [n, 0 as Bit])));
  const [done, setDone] = useState<Set<number>>(new Set());
  const [seen, setSeen] = useState<Set<string>>(() => new Set(["0".repeat(def.spec.inputs.length)]));

  function toggle(nid: string) {
    const next = { ...inputs, [nid]: inputs[nid] ? 0 : 1 } as Record<string, Bit>;
    setInputs(next);
    setSeen((s) => new Set(s).add(def.spec.inputs.map((n) => next[n]).join("")));
    const v = evalCircuit(layout.nodes, next);
    setDone((d) => {
      const out = new Set(d);
      def.goals.forEach((g, k) => { if (Object.entries(g.want).every(([nid2, bit]) => v[nid2] === bit)) out.add(k); });
      return out;
    });
  }

  return (
    <div className="space-y-5">
      {picker}
      <p className="max-w-prose">{def.blurb} Flip the switches.</p>
      <Circuit layout={layout} inputs={inputs} onToggle={toggle} label={`Interactive ${def.title}`} />
      {depth !== "light" && <p role="status" className="text-center text-sm text-lab-muted">Combinations tried: <strong className="text-lab-deep">{seen.size} of {1 << def.spec.inputs.length}</strong></p>}
      {depth === "deep" && (
        <Block title="Goals">
          <ul className="space-y-2">
            {def.goals.map((g, k) => (
              <li key={g.text} className={cn("flex items-start gap-2.5 rounded-2xl border-2 px-4 py-3", done.has(k) ? "border-do bg-do/15" : "border-lab-tint bg-white")}>
                <Target className={cn("mt-0.5 size-4 shrink-0", done.has(k) ? "text-do-ink" : "text-lab-muted")} aria-hidden />
                <span className="max-w-prose">{g.text} <span className="sr-only">{done.has(k) ? "Done" : "Not done yet"}</span></span>
                {done.has(k) && <span className="ml-auto text-sm font-semibold text-do-ink" aria-hidden>Done</span>}
              </li>
            ))}
          </ul>
        </Block>
      )}
    </div>
  );
}
