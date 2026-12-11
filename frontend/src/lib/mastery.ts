import { allocateQuestions, planLesson, type FormatId, type VarkIndex } from "@/lib/vark";
import { evalCircuit, evalExpr, evalGate, layoutCircuit, parseExpr, type Bit, type CircuitSpec, type GateId } from "@/lib/logic";

type Rng = () => number;
const bit = (rng: Rng): Bit => (rng() < 0.5 ? 0 : 1);
function shuffle<T>(xs: readonly T[], rng: Rng): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const take = <T,>(xs: readonly T[], n: number, rng: Rng) => shuffle(xs, rng).slice(0, n);

export type Question =
  | { id: string; format: "visual"; gate: GateId; a: Bit; b: Bit; answer: Bit }
  | { id: string; format: "aural"; gate: GateId; options: GateId[] }
  | { id: string; format: "read"; expr: string; env: Record<string, Bit>; answer: Bit }
  | { id: string; format: "kinesthetic"; spec: CircuitSpec; start: Record<string, Bit>; target: Bit; solution: Record<string, Bit> };

const VISUAL_GATES: GateId[] = ["NOT", "AND", "OR", "XOR", "NAND", "NOR"];
const AURAL_GATES: GateId[] = ["AND", "OR", "XOR", "NAND", "NOR"];
export const READ_TEMPLATES = ["A AND NOT B", "(A OR B) AND NOT C", "NOT (A AND B)", "A XOR B", "(A NAND B) OR C", "NOT (A OR B)", "(A XOR B) AND C", "A NOR B", "NOT A OR B", "(A AND B) XOR C"];

const KINE_SPECS: CircuitSpec[] = [
  { inputs: ["A", "B", "C"], gates: [{ id: "g1", gate: "AND", from: ["A", "B"] }, { id: "g2", gate: "OR", from: ["g1", "C"] }], outputs: [{ id: "Q", label: "Bulb", from: "g2" }] },
  { inputs: ["A", "B", "C"], gates: [{ id: "g1", gate: "NOT", from: ["A"] }, { id: "g2", gate: "AND", from: ["g1", "B"] }, { id: "g3", gate: "XOR", from: ["g2", "C"] }], outputs: [{ id: "Q", label: "Bulb", from: "g3" }] },
  { inputs: ["A", "B", "C"], gates: [{ id: "g1", gate: "NAND", from: ["A", "B"] }, { id: "g2", gate: "NOR", from: ["B", "C"] }, { id: "g3", gate: "AND", from: ["g1", "g2"] }], outputs: [{ id: "Q", label: "Bulb", from: "g3" }] },
  { inputs: ["A", "B", "C"], gates: [{ id: "g1", gate: "XOR", from: ["A", "B"] }, { id: "g2", gate: "NOT", from: ["C"] }, { id: "g3", gate: "OR", from: ["g1", "g2"] }], outputs: [{ id: "Q", label: "Bulb", from: "g3" }] },
];

const stateOf = (spec: CircuitSpec, m: number): Record<string, Bit> =>
  Object.fromEntries(spec.inputs.map((n, k) => [n, ((m >> (spec.inputs.length - 1 - k)) & 1) as Bit]));

function visual(i: number, used: Set<string>, rng: Rng): Question {
  const gate = shuffle(VISUAL_GATES.filter((g) => !used.has(g)), rng)[0] ?? shuffle(VISUAL_GATES, rng)[0];
  used.add(gate);
  const a = bit(rng), b = bit(rng);
  return { id: `v${i}`, format: "visual", gate, a, b, answer: evalGate(gate, a, b) };
}
function aural(i: number, used: Set<string>, rng: Rng): Question {
  const gate = shuffle(AURAL_GATES.filter((g) => !used.has(g)), rng)[0] ?? shuffle(AURAL_GATES, rng)[0];
  used.add(gate);
  return { id: `a${i}`, format: "aural", gate, options: shuffle([gate, ...take(AURAL_GATES.filter((g) => g !== gate), 3, rng)], rng) };
}
function read(i: number, used: Set<string>, rng: Rng): Question {
  const expr = shuffle(READ_TEMPLATES.filter((t) => !used.has(t)), rng)[0] ?? shuffle(READ_TEMPLATES, rng)[0];
  used.add(expr);
  const env: Record<string, Bit> = { A: bit(rng), B: bit(rng), C: bit(rng) };
  return { id: `r${i}`, format: "read", expr, env, answer: evalExpr(parseExpr(expr), env) };
}
function kinesthetic(i: number, rng: Rng): Question {
  for (;;) {
    const spec = KINE_SPECS[Math.floor(rng() * KINE_SPECS.length)];
    const nodes = layoutCircuit(spec).nodes;
    const target = bit(rng);
    const out = (m: number) => evalCircuit(nodes, stateOf(spec, m)).Q;
    const wrong = [...Array(8).keys()].filter((m) => out(m) !== target);
    const right = [...Array(8).keys()].filter((m) => out(m) === target);
    if (!wrong.length || !right.length) continue;
    return { id: `k${i}`, format: "kinesthetic", spec, target, start: stateOf(spec, wrong[Math.floor(rng() * wrong.length)]), solution: stateOf(spec, right[Math.floor(rng() * right.length)]) };
  }
}

/** Build the mastery check. Counts per format follow the index; the strongest format comes first in each round. */
export function buildMastery(index: VarkIndex, total = 8, rng: Rng = Math.random): Question[] {
  const counts = allocateQuestions(index, total);
  const plan = planLesson(index);
  const used = { visual: new Set<string>(), aural: new Set<string>(), read: new Set<string>() };
  const make: Record<FormatId, (n: number) => Question> = {
    visual: (n) => visual(n, used.visual, rng), aural: (n) => aural(n, used.aural, rng),
    read: (n) => read(n, used.read, rng), kinesthetic: (n) => kinesthetic(n, rng),
  };
  const made: Record<FormatId, number> = { visual: 0, aural: 0, read: 0, kinesthetic: 0 };
  const out: Question[] = [];
  while (out.length < total) {
    for (const p of plan) if (made[p.id] < counts[p.id]) out.push(make[p.id](made[p.id]++));
  }
  return out;
}
