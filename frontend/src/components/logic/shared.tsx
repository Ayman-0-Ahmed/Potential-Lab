import { useState } from "react";
import { Check, Lightbulb, X } from "lucide-react";
import { equivalent, parseExpr, type Row } from "@/lib/logic";
import { cn } from "@/lib/utils";
import { BTN, BTN_OUTLINE, BTN_PRIMARY } from "./ui";

/** Small labelled block used inside format panels. */
export function Block({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("space-y-3", className)}>
      {title && <h4 className="text-sm font-semibold text-lab-muted">{title}</h4>}
      {children}
    </section>
  );
}

/** Tab-like selector for choosing between a few options (e.g. which circuit). */
export function Picker<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={o.id === value} onClick={() => onChange(o.id)}
                className={cn(BTN, "border-2", o.id === value ? "border-lab-blue bg-lab-sky" : "border-lab-tint bg-white hover:border-lab-mid")}>{o.label}</button>
      ))}
    </div>
  );
}

/** Worksheet-style truth table: type the output column, then check. */
export function FillTable({ rows, gateName }: { rows: Row[]; gateName: string }) {
  const two = rows[0].b !== null;
  const [vals, setVals] = useState<string[]>(() => rows.map(() => ""));
  const [checked, setChecked] = useState(false);
  const [shown, setShown] = useState(false);
  const right = rows.map((r, i) => vals[i].trim() === String(r.out));
  const allRight = right.every(Boolean);
  return (
    <div className="space-y-3">
      <p className="text-sm text-lab-muted">Fill in the Q column for the {gateName} gate, then check.</p>
      <table className="w-full max-w-xs border-separate border-spacing-y-1 text-center">
        <thead><tr className="text-sm text-lab-muted"><th scope="col">A</th>{two && <th scope="col">B</th>}<th scope="col">Q</th></tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="bg-white tabular-nums">
              <td className="rounded-l-lg py-1 font-semibold">{r.a}</td>
              {two && <td className="py-1 font-semibold">{r.b}</td>}
              <td className="rounded-r-lg py-1">
                <div className="flex items-center justify-center gap-1.5">
                  <input aria-label={`Q when A is ${r.a}${two ? ` and B is ${r.b}` : ""}`} inputMode="numeric" maxLength={1}
                         value={shown ? String(r.out) : vals[i]} readOnly={shown}
                         onChange={(e) => { const v = e.target.value.replace(/[^01]/g, ""); setVals((p) => p.map((x, k) => (k === i ? v : x))); setChecked(false); }}
                         className="size-9 rounded-lg border-2 border-lab-tint bg-white text-center font-bold outline-none focus-visible:border-lab-blue" />
                  {checked && !shown && (right[i] ? <Check className="size-4 text-do-ink" aria-label="correct" /> : <X className="size-4 text-destructive" aria-label="not right" />)}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={BTN_PRIMARY} onClick={() => setChecked(true)} disabled={vals.some((v) => v === "") || shown}>Check</button>
        <button type="button" className={BTN_OUTLINE} onClick={() => setShown(true)} disabled={shown}>Show answers</button>
        {checked && !shown && <p role="status" className={cn("text-sm font-medium", allRight ? "text-do-ink" : "text-lab-muted")}>{allRight ? "All correct." : "Some rows are off. Fix the ones marked and check again."}</p>}
      </div>
    </div>
  );
}

/** Type a boolean expression for a described situation. Any equivalent form is accepted. */
export function WriteIt({ prompt, answer }: { prompt: string; answer: string }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<{ ok: boolean; msg: string } | null>(null);
  const [hint, setHint] = useState(false);
  function check() {
    try {
      parseExpr(text);
      const ok = equivalent(text, answer);
      setResult({ ok, msg: ok ? "Correct. Your expression gives the right output for every combination." : "That parses, but it gives a wrong output for at least one combination. Try again." });
    } catch (e) { setResult({ ok: false, msg: (e as Error).message }); }
  }
  const id = `write-${prompt.length}-${answer.length}`;
  return (
    <div className="space-y-3">
      <label htmlFor={id} className="block max-w-prose font-medium">{prompt}</label>
      <div className="flex max-w-lg flex-wrap gap-2">
        <input id={id} value={text} onChange={(e) => { setText(e.target.value); setResult(null); }} onKeyDown={(e) => e.key === "Enter" && check()}
               placeholder="e.g. A AND NOT B" autoComplete="off" spellCheck={false}
               className="h-11 min-w-0 flex-1 rounded-2xl border-2 border-lab-tint bg-white px-4 font-mono text-base outline-none focus-visible:border-lab-blue" />
        <button type="button" className={BTN_PRIMARY} onClick={check} disabled={!text.trim()}>Check</button>
        <button type="button" className={BTN_OUTLINE} onClick={() => setHint((h) => !h)} aria-expanded={hint}><Lightbulb className="size-4" aria-hidden /> Hint</button>
      </div>
      <p className="text-xs text-lab-muted">Use the letters from the question with AND, OR, NOT, XOR, NAND, NOR and brackets. Symbols work too: &amp; | ! ^</p>
      <div role="status" className="min-h-6 text-sm">
        {result && <p className={cn("flex items-start gap-2 font-medium", result.ok ? "text-do-ink" : "text-destructive")}>{result.ok ? <Check className="mt-0.5 size-4 shrink-0" aria-hidden /> : <X className="mt-0.5 size-4 shrink-0" aria-hidden />}{result.msg}</p>}
        {hint && <p className="mt-1 text-lab-muted">One correct answer: <code className="rounded bg-lab-sky px-1.5 py-0.5 font-mono">{answer}</code></p>}
      </div>
    </div>
  );
}
