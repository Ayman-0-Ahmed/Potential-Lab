// Pure logic-gate engine: gates, truth tables, a small boolean-expression parser, and circuit
// evaluation + auto-layout. No React, so it can be unit-tested on its own.
export type Bit = 0 | 1;
export type GateId = "BUF" | "NOT" | "AND" | "OR" | "XOR" | "NAND" | "NOR";

export const GATE_INFO: Record<GateId, { arity: 1 | 2; fn: (a: Bit, b: Bit) => Bit }> = {
  BUF: { arity: 1, fn: (a) => a },
  NOT: { arity: 1, fn: (a) => (a ? 0 : 1) },
  AND: { arity: 2, fn: (a, b) => (a && b ? 1 : 0) },
  OR: { arity: 2, fn: (a, b) => (a || b ? 1 : 0) },
  XOR: { arity: 2, fn: (a, b) => (a !== b ? 1 : 0) },
  NAND: { arity: 2, fn: (a, b) => (a && b ? 0 : 1) },
  NOR: { arity: 2, fn: (a, b) => (a || b ? 0 : 1) },
};

export const evalGate = (g: GateId, a: Bit, b: Bit = 0): Bit => GATE_INFO[g].fn(a, b);

export type Row = { a: Bit; b: Bit | null; out: Bit };

export function truthTable(g: GateId): Row[] {
  if (GATE_INFO[g].arity === 1) return ([0, 1] as Bit[]).map((a) => ({ a, b: null, out: evalGate(g, a) }));
  const rows: Row[] = [];
  for (const a of [0, 1] as Bit[]) for (const b of [0, 1] as Bit[]) rows.push({ a, b, out: evalGate(g, a, b) });
  return rows;
}

/* ---------------- boolean expressions ---------------- */

export type Expr =
  | { t: "var"; n: string }
  | { t: "not"; e: Expr }
  | { t: "bin"; op: "AND" | "OR" | "XOR" | "NAND" | "NOR"; l: Expr; r: Expr };

const WORDS = new Set(["AND", "OR", "NOT", "XOR", "NAND", "NOR"]);
const SYMBOL: Record<string, string> = { "!": "NOT", "~": "NOT", "¬": "NOT", "&": "AND", "*": "AND", "·": "AND", "∧": "AND", "|": "OR", "+": "OR", "∨": "OR", "^": "XOR", "⊕": "XOR" };

function tokenize(src: string): string[] {
  const out: string[] = [];
  const re = /\s*(?:([A-Za-z]+)|([()!~¬&*·∧|+∨^⊕])|(\S))/gy;
  let m: RegExpExecArray | null;
  while (re.lastIndex < src.length && (m = re.exec(src))) {
    if (m[1]) {
      const w = m[1].toUpperCase();
      if (WORDS.has(w)) out.push(w);
      else if (m[1].length === 1) out.push(w);          // a single letter is a variable
      else throw new Error(`"${m[1]}" is not a gate word or a single-letter input. Use AND, OR, NOT, XOR, NAND, NOR.`);
    } else if (m[2]) out.push(m[2] === "(" || m[2] === ")" ? m[2] : SYMBOL[m[2]]);
    else if (m[3]) throw new Error(`I don't understand "${m[3]}".`);
    else break;
  }
  return out;
}

/** Precedence, tightest first: NOT, then AND/NAND, then XOR, then OR/NOR. Use brackets when unsure. */
export function parseExpr(src: string): Expr {
  const toks = tokenize(src);
  if (toks.length === 0) throw new Error("Type an expression first.");
  let i = 0;
  const peek = () => toks[i];
  const level = (ops: string[], next: () => Expr): Expr => {
    let l = next();
    while (peek() !== undefined && ops.includes(peek())) {
      const op = toks[i++] as "AND" | "OR" | "XOR" | "NAND" | "NOR";
      l = { t: "bin", op, l, r: next() };
    }
    return l;
  };
  const unary = (): Expr => {
    if (peek() === "NOT") { i++; return { t: "not", e: unary() }; }
    return primary();
  };
  const primary = (): Expr => {
    const t = toks[i++];
    if (t === undefined) throw new Error("The expression ends too early.");
    if (t === "(") {
      const e = orLevel();
      if (toks[i++] !== ")") throw new Error("A bracket is not closed.");
      return e;
    }
    if (t === ")" || WORDS.has(t)) throw new Error(`Unexpected "${t}". An input letter or a bracket was expected.`);
    return { t: "var", n: t };
  };
  const andLevel = () => level(["AND", "NAND"], unary);
  const xorLevel = () => level(["XOR"], andLevel);
  const orLevel = (): Expr => level(["OR", "NOR"], xorLevel);
  const e = orLevel();
  if (i < toks.length) throw new Error(`Unexpected "${toks[i]}". Is an operator missing?`);
  return e;
}

export function evalExpr(e: Expr, env: Record<string, Bit>): Bit {
  if (e.t === "var") return env[e.n] ?? 0;
  if (e.t === "not") return evalGate("NOT", evalExpr(e.e, env));
  return evalGate(e.op, evalExpr(e.l, env), evalExpr(e.r, env));
}

export function varsOf(e: Expr, acc = new Set<string>()): string[] {
  if (e.t === "var") acc.add(e.n);
  else if (e.t === "not") varsOf(e.e, acc);
  else { varsOf(e.l, acc); varsOf(e.r, acc); }
  return [...acc].sort();
}

/** True when both expressions give the same output for every combination of inputs. */
export function equivalent(a: string, b: string): boolean {
  const ea = parseExpr(a), eb = parseExpr(b);
  const vars = [...new Set([...varsOf(ea), ...varsOf(eb)])].sort();
  for (let m = 0; m < 1 << vars.length; m++) {
    const env: Record<string, Bit> = {};
    vars.forEach((v, k) => { env[v] = ((m >> (vars.length - 1 - k)) & 1) as Bit; });
    if (evalExpr(ea, env) !== evalExpr(eb, env)) return false;
  }
  return true;
}

/* ---------------- circuits ---------------- */

export type CircuitSpec = {
  inputs: string[];
  gates: { id: string; gate: GateId; from: string[] }[];
  outputs: { id: string; label: string; from: string }[];
};

export type CircuitNode = { id: string; kind: "in" | "gate" | "out"; gate?: GateId; from: string[]; x: number; y: number; label: string };
export type CircuitLayout = { nodes: CircuitNode[]; width: number; height: number };

export const GATE_W = 58;   // symbol width in px, matches the drawing in components/logic/Circuit.tsx
export const GATE_H = 40;
const COL = 112;            // horizontal distance between gate columns
const ROW = 62;             // minimum vertical distance between things in the same column

export function evalCircuit(nodes: CircuitNode[], inputs: Record<string, Bit>): Record<string, Bit> {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const memo: Record<string, Bit> = {};
  const val = (id: string): Bit => {
    if (id in memo) return memo[id];
    const n = byId.get(id);
    if (!n) throw new Error(`Unknown node ${id}`);
    const v: Bit = n.kind === "in" ? (inputs[id] ?? 0)
      : n.kind === "out" ? val(n.from[0])
      : evalGate(n.gate!, val(n.from[0]), n.from.length > 1 ? val(n.from[1]) : 0);
    return (memo[id] = v);
  };
  nodes.forEach((n) => val(n.id));
  return memo;
}

/** Inputs on the left, gates in columns by depth, outputs on the right. x/y are the gate's top-left, or a switch/bulb centre. */
export function layoutCircuit(spec: CircuitSpec): CircuitLayout {
  const level: Record<string, number> = {};
  spec.inputs.forEach((id) => (level[id] = 0));
  const pending = [...spec.gates];
  while (pending.length) {
    const k = pending.findIndex((g) => g.from.every((f) => f in level));
    if (k === -1) throw new Error("Circuit has a loop or an unknown wire.");
    const [g] = pending.splice(k, 1);
    level[g.id] = 1 + Math.max(...g.from.map((f) => level[f]));
  }
  const maxLevel = Math.max(0, ...spec.gates.map((g) => level[g.id]));
  const nodes: CircuitNode[] = [];
  const pinY: Record<string, number> = {};   // y of each node's output pin

  const top = 44;
  spec.inputs.forEach((id, i) => {
    const y = top + i * ROW;
    nodes.push({ id, kind: "in", from: [], x: 38, y, label: id });
    pinY[id] = y;
  });

  for (let lv = 1; lv <= maxLevel; lv++) {
    const here = spec.gates.filter((g) => level[g.id] === lv)
      .map((g) => ({ g, want: g.from.reduce((n, f) => n + pinY[f], 0) / g.from.length }))
      .sort((a, b) => a.want - b.want);
    let prev = -Infinity;
    for (const { g, want } of here) {
      const y = Math.max(want, prev + ROW);
      prev = y;
      nodes.push({ id: g.id, kind: "gate", gate: g.gate, from: g.from, x: 100 + (lv - 1) * COL, y: y - GATE_H / 2, label: g.gate });
      pinY[g.id] = y;
    }
  }

  const outX = 100 + maxLevel * COL + 34;
  let prev = -Infinity;
  [...spec.outputs].sort((a, b) => pinY[a.from] - pinY[b.from]).forEach((o) => {
    const y = Math.max(pinY[o.from], prev + ROW);
    prev = y;
    nodes.push({ id: o.id, kind: "out", from: [o.from], x: outX, y, label: o.label });
  });

  const bottom = Math.max(...nodes.map((n) => (n.kind === "gate" ? n.y + GATE_H : n.y + 24)));
  return { nodes, width: outX + 88, height: bottom + 28 };
}

/** One gate between its inputs and an output called Q. */
export function gateSpec(g: GateId): CircuitSpec {
  const inputs = GATE_INFO[g].arity === 1 ? ["A"] : ["A", "B"];
  return { inputs, gates: [{ id: "g", gate: g, from: inputs }], outputs: [{ id: "Q", label: "Q", from: "g" }] };
}

export const bitsOf = (n: number, count: number, names: string[]): Record<string, Bit> =>
  Object.fromEntries(names.map((nm, k) => [nm, ((n >> (count - 1 - k)) & 1) as Bit]));
