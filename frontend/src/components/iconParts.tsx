// Small SVG building blocks shared by the test icons.

type Dir = "v" | "h";
export function Grad({ id, a, b, dir = "v" }: { id: string; a: string; b: string; dir?: Dir }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={dir === "h" ? 1 : 0} y2={dir === "v" ? 1 : 0}>
      <stop offset="0" stopColor={a} />
      <stop offset="1" stopColor={b} />
    </linearGradient>
  );
}

export function Spark({ x, y, s = 1, fill, delay = "0s" }: { x: number; y: number; s?: number; fill: string; delay?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className="ti-twinkle" style={{ animationDelay: delay }} fill={fill}
            d="M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2Z" />
    </g>
  );
}
