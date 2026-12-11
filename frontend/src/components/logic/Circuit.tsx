import { Fragment } from "react";
import { Check, X } from "lucide-react";
import { GATE_H, GATE_W, evalCircuit, truthTable, type Bit, type CircuitLayout, type CircuitNode, type GateId, type Row } from "@/lib/logic";
import { cn } from "@/lib/utils";

/* ---------- gate symbols (ANSI shapes, drawn in a 58 x 40 box) ---------- */

const BODY: Record<GateId, string> = {
  AND: "M6 1 H28 A19 19 0 0 1 28 39 H6 Z",
  NAND: "M6 1 H28 A19 19 0 0 1 28 39 H6 Z",
  OR: "M6 1 Q30 1 49 20 Q30 39 6 39 Q18 20 6 1 Z",
  NOR: "M6 1 Q30 1 49 20 Q30 39 6 39 Q18 20 6 1 Z",
  XOR: "M12 1 Q36 1 52 20 Q36 39 12 39 Q24 20 12 1 Z",
  NOT: "M6 3 L44 20 L6 37 Z",
  BUF: "M6 3 L50 20 L6 37 Z",
};
const TIP: Record<GateId, number> = { AND: 47, NAND: 47, OR: 49, NOR: 49, XOR: 52, NOT: 44, BUF: 50 };
const BUBBLE = new Set<GateId>(["NOT", "NAND", "NOR"]);
const INSTUB: Record<GateId, number> = { AND: 6, NAND: 6, OR: 11, NOR: 11, XOR: 6, NOT: 6, BUF: 6 };

function GateSymbol({ gate, on }: { gate: GateId; on: Bit }) {
  const two = gate !== "NOT" && gate !== "BUF";
  const end = TIP[gate] + (BUBBLE.has(gate) ? 8 : 0);
  return (
    <g fill="none" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" className="stroke-lab-deep">
      {two ? (<><line x1="0" y1="10" x2={INSTUB[gate]} y2="10" /><line x1="0" y1="30" x2={INSTUB[gate]} y2="30" /></>) : <line x1="0" y1="20" x2="6" y2="20" />}
      <path d={BODY[gate]} className={on ? "fill-lab-sky" : "fill-white"} />
      {gate === "XOR" && <path d="M5 1 Q17 20 5 39" />}
      {BUBBLE.has(gate) && <circle cx={TIP[gate] + 4} cy="20" r="4" className="fill-white" />}
      <line x1={end} y1="20" x2={GATE_W} y2="20" />
    </g>
  );
}

/* ---------- circuit ---------- */

const pinIn = (n: CircuitNode, k: number) =>
  n.kind === "gate" ? { x: n.x, y: n.y + (n.from.length > 1 ? (k === 0 ? 10 : 30) : 20) } : { x: n.x - 17, y: n.y };
const pinOut = (n: CircuitNode) => (n.kind === "gate" ? { x: n.x + GATE_W, y: n.y + 20 } : { x: n.x + 19, y: n.y });

export type CircuitProps = {
  layout: CircuitLayout;
  inputs: Record<string, Bit>;
  onToggle?: (id: string) => void;
  hideOutputs?: boolean;     // show "?" on bulbs (for questions)
  showGateNames?: boolean;
  label: string;             // accessible description
  className?: string;
};

export function Circuit({ layout, inputs, onToggle, hideOutputs, showGateNames = true, label, className }: CircuitProps) {
  const values = evalCircuit(layout.nodes, inputs);
  const byId = new Map(layout.nodes.map((n) => [n.id, n]));
  const summary = layout.nodes
    .filter((n) => n.kind !== "gate")
    .map((n) => `${n.label} ${n.kind === "out" && hideOutputs ? "unknown" : values[n.id]}`).join(", ");

  return (
    <div className={cn("relative mx-auto w-full", className)} style={{ maxWidth: layout.width * 1.15 }}>
      <svg viewBox={`0 0 ${layout.width} ${layout.height}`} className="block w-full" role="img" aria-label={`${label}. ${summary}.`}>
        {/* wires first, so symbols sit on top */}
        {layout.nodes.flatMap((n) => n.from.map((src, k) => {
          const a = pinOut(byId.get(src)!), b = pinIn(n, k), mid = a.x + (b.x - a.x) / 2;
          const v = values[src];
          return (
            <Fragment key={`${src}-${n.id}-${k}`}>
              <path d={`M${a.x} ${a.y} H${mid} V${b.y} H${b.x}`} fill="none" strokeWidth={v ? 4 : 3} strokeLinecap="round" strokeLinejoin="round"
                    className={v ? "stroke-lab-blue" : "stroke-lab-muted/45"} />
            </Fragment>
          );
        }))}
        {/* value tags at every source pin */}
        {layout.nodes.filter((n) => n.kind !== "out").map((n) => {
          const p = pinOut(n);
          return (
            <g key={`tag-${n.id}`} transform={`translate(${p.x + 3} ${p.y - 9})`} aria-hidden>
              <rect width="14" height="14" rx="4" className={values[n.id] ? "fill-lab-blue" : "fill-lab-tint"} />
              <text x="7" y="11" textAnchor="middle" fontSize="10" fontWeight="700" className={values[n.id] ? "fill-white" : "fill-lab-deep"}>{values[n.id]}</text>
            </g>
          );
        })}
        {layout.nodes.map((n) => {
          if (n.kind === "gate") return (
            <g key={n.id} transform={`translate(${n.x} ${n.y})`}>
              <GateSymbol gate={n.gate!} on={values[n.id]} />
              {showGateNames && <text x={GATE_W / 2 - 4} y={GATE_H + 14} textAnchor="middle" fontSize="11" fontWeight="600" className="fill-lab-muted">{n.gate}</text>}
            </g>
          );
          if (n.kind === "out") {
            const on = !hideOutputs && values[n.id] === 1;
            return (
              <g key={n.id}>
                {on && <circle cx={n.x} cy={n.y} r="26" className="fill-lab-sun/35" />}
                <circle cx={n.x} cy={n.y} r="17" strokeWidth="2.5" className={cn("stroke-lab-deep", on ? "fill-lab-sun" : "fill-white")} />
                <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="14" fontWeight="700" className="fill-lab-deep">{hideOutputs ? "?" : values[n.id]}</text>
                <text x={n.x} y={n.y + 36} textAnchor="middle" fontSize="12" fontWeight="600" className="fill-lab-deep">{n.label}</text>
              </g>
            );
          }
          return null;
        })}
      </svg>

      {/* switches are real buttons laid over the drawing, so they work with keyboard and screen readers */}
      {layout.nodes.filter((n) => n.kind === "in").map((n) => {
        const on = values[n.id] === 1;
        const pos = { left: `${(n.x / layout.width) * 100}%`, top: `${(n.y / layout.height) * 100}%` };
        const cls = cn("absolute flex size-[clamp(2.25rem,9%,2.75rem)] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 text-[10px] font-bold leading-none",
          on ? "border-lab-deep bg-lab-sun text-lab-deep" : "border-lab-deep bg-white text-lab-deep");
        const inner = (<><span className="text-xs">{n.label}</span><span className="mt-0.5 text-sm tabular-nums">{on ? 1 : 0}</span></>);
        return onToggle ? (
          <button key={n.id} type="button" style={pos} onClick={() => onToggle(n.id)} aria-pressed={on}
                  aria-label={`Switch ${n.label}, currently ${on ? 1 : 0}. Press to flip.`}
                  className={cn(cls, "cursor-pointer transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lab-blue")}>{inner}</button>
        ) : <span key={n.id} style={pos} className={cls} aria-hidden>{inner}</span>;
      })}
    </div>
  );
}

/* ---------- truth table ---------- */

export function TruthTable({ rows, gate, highlight, caption }: { rows: Row[]; gate: GateId; highlight?: number | null; caption?: string }) {
  const two = rows[0]?.b !== null;
  return (
    <table className="w-full max-w-xs border-separate border-spacing-y-1 text-center">
      <caption className="mb-1 text-left text-sm font-semibold">{caption ?? `${gate === "BUF" ? "Wire" : gate} truth table`}</caption>
      <thead>
        <tr className="text-sm text-lab-muted">
          <th scope="col" className="font-semibold">A</th>{two && <th scope="col" className="font-semibold">B</th>}<th scope="col" className="font-semibold">Q</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} aria-current={highlight === i ? "true" : undefined} className={cn("tabular-nums transition-colors", highlight === i ? "bg-lab-sun/40" : "bg-white")}>
            <td className="rounded-l-lg py-1.5 font-semibold">{r.a}</td>
            {two && <td className="py-1.5 font-semibold">{r.b}</td>}
            <td className={cn("rounded-r-lg py-1.5 font-bold", r.out ? "text-lab-blue" : "text-lab-muted")}>{r.out}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ---------- timing diagram ---------- */

export function TimingDiagram({ gate }: { gate: GateId }) {
  const rows = truthTable(gate);
  const sigs: { name: string; bits: Bit[] }[] = [{ name: "A", bits: rows.map((r) => r.a) }];
  if (rows[0].b !== null) sigs.push({ name: "B", bits: rows.map((r) => r.b as Bit) });
  sigs.push({ name: "Q", bits: rows.map((r) => r.out) });
  const step = 56, left = 28, h = 34, pad = 12, W = left + rows.length * step + 8, H = sigs.length * (h + pad) + 4;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-md" role="img"
         aria-label={`Timing diagram for ${gate}: ${sigs.map((s) => `${s.name} is ${s.bits.join(", ")}`).join("; ")} across ${rows.length} steps.`}>
      {sigs.map((s, k) => {
        const y0 = k * (h + pad) + 4, hi = y0 + 4, lo = y0 + h - 4;
        let d = `M${left} ${s.bits[0] ? hi : lo}`;
        s.bits.forEach((b, i) => { d += ` V${b ? hi : lo} H${left + (i + 1) * step}`; if (s.bits[i + 1] !== undefined) d += ` V${s.bits[i + 1] ? hi : lo}`; });
        const out = s.name === "Q";
        return (
          <g key={s.name}>
            <text x="4" y={y0 + h / 2 + 5} fontSize="13" fontWeight="700" className="fill-lab-deep">{s.name}</text>
            <line x1={left} x2={W - 8} y1={lo} y2={lo} strokeDasharray="2 4" className="stroke-lab-tint" />
            <path d={d} fill="none" strokeWidth="3" strokeLinejoin="round" className={out ? "stroke-lab-blue" : "stroke-lab-deep"} />
          </g>
        );
      })}
      {rows.map((_, i) => <line key={i} x1={left + i * step} x2={left + i * step} y1="0" y2={H} className="stroke-lab-tint" strokeDasharray="1 4" />)}
    </svg>
  );
}

/** Small tick/cross used in feedback lines. */
export const Mark = ({ ok }: { ok: boolean }) =>
  ok ? <Check className="size-4 text-do-ink" aria-label="correct" /> : <X className="size-4 text-destructive" aria-label="not yet" />;
