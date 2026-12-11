import { useMemo, useRef, useState } from "react";
import { Check, RotateCcw, Trophy, Volume2, X } from "lucide-react";
import { rowTones, stopAudio } from "@/lib/audio";
import { buildMastery, type Question } from "@/lib/mastery";
import { evalCircuit, gateSpec, layoutCircuit, truthTable, type Bit, type GateId } from "@/lib/logic";
import { FORMAT, FORMAT_IDS, type FormatId, type VarkIndex } from "@/lib/vark";
import { CHAPTERS } from "@/data/logicLesson";
import { cn } from "@/lib/utils";
import { Circuit } from "./Circuit";
import { BTN, BTN_OUTLINE, BTN_PRIMARY, BTN_SUN } from "./ui";

const ruleOf = (g: GateId) => CHAPTERS.find((c) => c.kind === "gate" && c.gate === g && "rule" in c)?.rule ?? "";
const gateLabel = (g: GateId) => g;

type Verdict = { correct: boolean; explain: string };

function BitButtons({ onPick, picked, answer }: { onPick: (v: Bit) => void; picked: Bit | null; answer: Bit }) {
  return (
    <div className="flex gap-3" role="group" aria-label="Your answer">
      {([0, 1] as Bit[]).map((v) => (
        <button key={v} type="button" disabled={picked !== null} onClick={() => onPick(v)} aria-pressed={picked === v}
                className={cn(BTN, "size-16 border-2 text-2xl", picked === null ? "border-lab-tint bg-white hover:border-lab-blue" : v === answer ? "border-lab-blue bg-lab-blue text-white" : picked === v ? "border-destructive bg-white" : "border-lab-tint bg-white opacity-50")}>{v}</button>
      ))}
    </div>
  );
}

/* ---- one component per question style ---- */

function VisualQ({ q, done }: { q: Extract<Question, { format: "visual" }>; done: (v: Verdict) => void }) {
  const layout = useMemo(() => layoutCircuit(gateSpec(q.gate)), [q.gate]);
  const [picked, setPicked] = useState<Bit | null>(null);
  return (
    <div className="space-y-4">
      <p className="text-lg font-medium">Look at the circuit. What will the bulb show?</p>
      <Circuit layout={layout} inputs={{ A: q.a, B: q.b }} hideOutputs label={`A ${q.gate} gate with A = ${q.a}${q.gate === "NOT" ? "" : ` and B = ${q.b}`}. The output is hidden`} />
      <BitButtons picked={picked} answer={q.answer} onPick={(v) => { setPicked(v); done({ correct: v === q.answer, explain: `${ruleOf(q.gate)} Here A = ${q.a}${q.gate === "NOT" ? "" : `, B = ${q.b}`}, so Q = ${q.answer}.` }); }} />
    </div>
  );
}

function AuralQ({ q, done }: { q: Extract<Question, { format: "aural" }>; done: (v: Verdict) => void }) {
  const rows = truthTable(q.gate);
  const [picked, setPicked] = useState<GateId | null>(null);
  const [text, setText] = useState(false);
  return (
    <div className="space-y-4">
      <p className="text-lg font-medium">Listen to all four combinations. Which gate made this sound?</p>
      <p className="max-w-prose text-sm text-lab-muted">Each group is A, then B (high beep = 1, low beep = 0), then a longer buzzy beep for the output.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={BTN_PRIMARY} onClick={() => void rowTones(rows)}><Volume2 className="size-4" aria-hidden /> Play the sound</button>
        <button type="button" className={BTN_OUTLINE} onClick={() => { stopAudio(); setText((t) => !t); }} aria-expanded={text}>Can't listen? Show the rows</button>
      </div>
      {text && <p className="font-mono text-sm">{rows.map((r) => `A${r.a} B${r.b} → ${r.out}`).join("   ")}</p>}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Which gate?">
        {q.options.map((g) => (
          <button key={g} type="button" disabled={picked !== null} aria-pressed={picked === g}
                  onClick={() => { setPicked(g); done({ correct: g === q.gate, explain: `That was ${q.gate}. ${ruleOf(q.gate)}` }); }}
                  className={cn(BTN, "border-2 px-6 py-3 text-base", picked === null ? "border-lab-tint bg-white hover:border-lab-blue" : g === q.gate ? "border-lab-blue bg-lab-blue text-white" : picked === g ? "border-destructive bg-white" : "border-lab-tint bg-white opacity-50")}>{gateLabel(g)}</button>
        ))}
      </div>
    </div>
  );
}

function ReadQ({ q, done }: { q: Extract<Question, { format: "read" }>; done: (v: Verdict) => void }) {
  const [picked, setPicked] = useState<Bit | null>(null);
  const names = Object.keys(q.env).filter((n) => q.expr.includes(n));
  return (
    <div className="space-y-4">
      <p className="text-lg font-medium">Work out the value of this expression.</p>
      <p className="rounded-2xl bg-lab-sky px-5 py-4 font-mono text-lg">{names.map((n) => `${n} = ${q.env[n]}`).join(",  ")}<br />{q.expr}</p>
      <p className="text-sm text-lab-muted">Order of work: brackets, then NOT, then AND/NAND, then XOR, then OR/NOR.</p>
      <BitButtons picked={picked} answer={q.answer} onPick={(v) => { setPicked(v); done({ correct: v === q.answer, explain: `Substituting ${names.map((n) => `${n}=${q.env[n]}`).join(", ")} into ${q.expr} gives ${q.answer}.` }); }} />
    </div>
  );
}

function KineQ({ q, done }: { q: Extract<Question, { format: "kinesthetic" }>; done: (v: Verdict) => void }) {
  const layout = useMemo(() => layoutCircuit(q.spec), [q.spec]);
  const [inputs, setInputs] = useState<Record<string, Bit>>(q.start);
  const [checked, setChecked] = useState(false);
  const now = evalCircuit(layout.nodes, inputs).Q;
  const want = q.target ? "ON" : "OFF";
  return (
    <div className="space-y-4">
      <p className="text-lg font-medium">Flip the switches so the bulb is <strong>{want}</strong>, then press Check.</p>
      <Circuit layout={layout} inputs={inputs} onToggle={checked ? undefined : (id) => setInputs((s) => ({ ...s, [id]: s[id] ? 0 : 1 }))} label={`Puzzle circuit. Make the bulb ${want}`} />
      <button type="button" className={BTN_PRIMARY} disabled={checked} onClick={() => {
        setChecked(true);
        const ok = now === q.target;
        done({ correct: ok, explain: ok ? `The bulb is ${want}. Nicely traced.` : `The bulb is ${now ? "ON" : "OFF"}, not ${want}. One way to do it: ${q.spec.inputs.map((n) => `${n}=${q.solution[n]}`).join(", ")}.` });
      }}>Check</button>
    </div>
  );
}

/* ---- the check ---- */

export type MasteryResult = { correct: number; total: number };

export function Mastery({ index, onFinish, previous }: { index: VarkIndex; onFinish: (r: MasteryResult) => void; previous?: { correct: number; total: number } }) {
  const [round, setRound] = useState(0);
  const questions = useMemo(() => buildMastery(index), [index, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [n, setN] = useState(0);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [results, setResults] = useState<{ format: FormatId; correct: boolean }[]>([]);
  const reported = useRef(false);

  const finished = n >= questions.length;
  const q = questions[n];
  const correct = results.filter((r) => r.correct).length;

  function answered(v: Verdict) { stopAudio(); setVerdict(v); setResults((r) => [...r, { format: q.format, correct: v.correct }]); }
  function next() {
    const nn = n + 1;
    setVerdict(null); setN(nn);
    if (nn >= questions.length && !reported.current) { reported.current = true; onFinish({ correct: results.filter((r) => r.correct).length, total: questions.length }); }
  }
  function again() { reported.current = false; setResults([]); setN(0); setVerdict(null); setRound((r) => r + 1); }

  if (finished) {
    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-lab-blue p-6 text-white md:p-8">
          <p className="flex items-center gap-2 text-sm font-semibold text-lab-sun"><Trophy className="size-4" aria-hidden /> MASTERY CHECK COMPLETE</p>
          <p className="mt-2 text-5xl font-semibold tabular-nums">{correct} / {questions.length}</p>
          <p className="mt-2 max-w-md text-white/85">{correct === questions.length ? "A perfect run." : correct >= questions.length * 0.75 ? "Strong. You know your gates." : "A good start. Revisit the chapters you found harder and try again."}</p>
        </div>
        <ul className="grid gap-2 sm:grid-cols-2">
          {FORMAT_IDS.filter((f) => results.some((r) => r.format === f)).map((f) => {
            const rs = results.filter((r) => r.format === f); const Icon = FORMAT[f].icon;
            return (
              <li key={f} className="flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-lab-tint">
                <span className={cn("flex size-9 items-center justify-center rounded-full", FORMAT[f].soft)}><Icon className={cn("size-5", FORMAT[f].ink)} aria-hidden /></span>
                <span className="flex-1 font-medium">{FORMAT[f].label} questions</span>
                <span className="tabular-nums text-lab-muted">{rs.filter((r) => r.correct).length} / {rs.length}</span>
              </li>
            );
          })}
        </ul>
        <p className="max-w-prose text-sm text-lab-muted">These show how this check went today. They are not a verdict on how you learn.</p>
        <button type="button" className={BTN_OUTLINE} onClick={again}><RotateCcw className="size-4" aria-hidden /> Try a new set of questions</button>
      </div>
    );
  }

  const Icon = FORMAT[q.format].icon;
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <span className={cn("inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold", FORMAT[q.format].soft, FORMAT[q.format].ink)}>
          <Icon className="size-4" aria-hidden /> {FORMAT[q.format].label} question
        </span>
        <span className="text-sm tabular-nums text-lab-muted" aria-label={`Question ${n + 1} of ${questions.length}`}>{n + 1} / {questions.length}</span>
      </div>
      <div className="flex gap-1" aria-hidden>{questions.map((_, i) => <span key={i} className={cn("h-1.5 flex-1 rounded-full", i < n ? "bg-lab-blue" : i === n ? "bg-lab-mid" : "bg-lab-tint")} />)}</div>
      {previous && n === 0 && <p className="text-sm text-lab-muted">Last time: {previous.correct} of {previous.total}.</p>}

      <div key={q.id}>
        {q.format === "visual" && <VisualQ q={q} done={answered} />}
        {q.format === "aural" && <AuralQ q={q} done={answered} />}
        {q.format === "read" && <ReadQ q={q} done={answered} />}
        {q.format === "kinesthetic" && <KineQ q={q} done={answered} />}
      </div>

      <div role="status" className="min-h-14">
        {verdict && (
          <div className="space-y-3">
            <p className={cn("flex items-start gap-2 font-medium", verdict.correct ? "text-do-ink" : "text-destructive")}>
              {verdict.correct ? <Check className="mt-0.5 size-5 shrink-0" aria-hidden /> : <X className="mt-0.5 size-5 shrink-0" aria-hidden />}
              <span>{verdict.correct ? "Correct. " : "Not quite. "}<span className="font-normal text-lab-deep">{verdict.explain}</span></span>
            </p>
            <button type="button" className={BTN_SUN} onClick={next}>{n + 1 < questions.length ? "Next question" : "See my result"}</button>
          </div>
        )}
      </div>
    </div>
  );
}
