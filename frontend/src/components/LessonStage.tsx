import { useEffect, useState } from "react";
import { MODES, STYLE, type ModeId } from "@/lib/modes";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const VIN = 9, R1 = 10, TARGET = 3.3;
const vout = (r2: number) => (VIN * r2) / (R1 + r2);

const NARRATION =
  "A voltage divider is two resistors in a row that share a supply voltage. The same current flows through both, " +
  "so each resistor takes a share of the voltage in proportion to its resistance. Take your output from the point " +
  "between them. With nine volts across a ten kilo-ohm resistor and another ten kilo-ohm resistor, the middle sits " +
  "at four and a half volts. Make the bottom resistor smaller and the output drops. Make it larger and the output " +
  "rises toward the supply.";

export default function LessonStage() {
  const [mode, setMode] = useState<ModeId>("watch");
  const [r2, setR2] = useState(10);
  const v = vout(r2);

  return (
    <section aria-labelledby="stage-title" className="overflow-hidden rounded-2xl border bg-card">
      <div className="px-6 pt-6">
        <p className="text-sm text-muted-foreground">Electronics basics, step 4 of 9</p>
        <h2 id="stage-title" className="mt-1 text-3xl font-semibold tracking-tight">Reading a voltage divider</h2>
        <p className="mt-2 max-w-prose text-muted-foreground">
          One idea in four formats. Switch whenever you like: they stay in step.
        </p>
      </div>

      <div role="group" aria-label="Lesson format" className="mt-5 grid grid-cols-4 gap-1 px-6">
        {MODES.map(({ id, label, icon: Icon }) => {
          const on = id === mode;
          return (
            <button key={id} type="button" aria-pressed={on} onClick={() => setMode(id)}
                    className="flex flex-col gap-2 pt-2 text-sm">
              <span className={cn("flex items-center justify-center gap-1.5", on ? `font-bold ${STYLE[id].ink}` : "text-muted-foreground")}>
                <Icon className="size-4" aria-hidden /> {label}
              </span>
              <span className={cn("h-1 rounded-full", STYLE[id].fill, !on && "opacity-30")} />
            </button>
          );
        })}
      </div>

      <div className="min-h-[19rem] p-6">
        {mode === "watch" && <Watch v={v} r2={r2} />}
        {mode === "listen" && <Listen />}
        {mode === "read" && <Read />}
        {mode === "do" && <Do r2={r2} v={v} setR2={setR2} />}
      </div>
    </section>
  );
}

function Watch({ v, r2 }: { v: number; r2: number }) {
  const H = 130, top = 10, hOut = (v / VIN) * H;
  return (
    <div className="grid items-center gap-6 md:grid-cols-[14rem_1fr]">
      <svg viewBox="0 0 220 150" role="img"
           aria-label={`A ${VIN} volt supply split across two resistors: ${(VIN - v).toFixed(1)} volts across R1 and ${v.toFixed(1)} volts across R2`}>
        <rect x="30" y={top} width="64" height={H - hOut} rx="4" fill="var(--watch)" opacity=".3" />
        <rect x="30" y={top + H - hOut} width="64" height={hOut} rx="4" fill="var(--watch)" />
        <text x="104" y={top + (H - hOut) / 2} dominantBaseline="middle" fontSize="11" fill="var(--foreground)">
          R1 takes {(VIN - v).toFixed(1)} V
        </text>
        <text x="104" y={top + H - hOut / 2} dominantBaseline="middle" fontSize="11" fill="var(--foreground)">
          R2 takes {v.toFixed(1)} V
        </text>
      </svg>
      <div className="max-w-prose space-y-3">
        <p>The {VIN} V supply is shared between the two resistors in proportion to their resistance. R1 is {R1} kΩ and R2 is {r2.toFixed(1)} kΩ, so R2 gets {Math.round((v / VIN) * 100)}% of the voltage.</p>
        <p className="text-sm text-muted-foreground">Open the Do tab and drag R2: this diagram follows along.</p>
      </div>
    </div>
  );
}

function Listen() {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => window.speechSynthesis?.cancel(), []); // stop when leaving the tab

  function toggle() {
    const s = window.speechSynthesis;
    if (playing) { s.cancel(); setPlaying(false); return; }
    const u = new SpeechSynthesisUtterance(NARRATION);
    u.rate = 0.95;
    u.onend = () => setPlaying(false);
    u.onerror = () => setPlaying(false);
    s.cancel(); s.speak(u); setPlaying(true);
  }

  if (!supported) return <p>This browser can't play narration. The Read tab has the same content.</p>;
  return (
    <div className="max-w-prose space-y-5">
      <div className="flex items-center gap-5">
        <Button onClick={toggle}>{playing ? "Stop narration" : "Play narration"}</Button>
        <div className="flex h-16 flex-1 items-center gap-[3px]" aria-hidden>
          {Array.from({ length: 32 }, (_, i) => (
            <span key={i} className={cn("w-1.5 origin-center rounded-full bg-listen", playing && "wave-bar")}
                  style={{ height: `${25 + ((i * 37) % 70)}%`, animationDelay: `${(i % 8) * 90}ms` }} />
          ))}
        </div>
      </div>
      <p className="text-sm text-muted-foreground">About a minute. Uses a voice installed on this device.</p>
      <details>
        <summary className="cursor-pointer text-sm underline">Show transcript</summary>
        <p className="mt-3 leading-relaxed">{NARRATION}</p>
      </details>
    </div>
  );
}

function Read() {
  return (
    <div className="grid gap-8 md:grid-cols-[1fr_15rem]">
      <div className="max-w-prose space-y-4 leading-relaxed">
        <p>A voltage divider uses two resistors in series to turn a higher voltage into a lower one. You take the output from the point between them.</p>
        <p className="text-2xl font-display">Vout = Vin × R2 ÷ (R1 + R2)</p>
        <p>The same current flows through both resistors, so each one drops a share of the supply in proportion to its resistance. A bigger R2 raises Vout. A smaller R2 lowers it.</p>
        <p>Dividers are a good way to scale a sensor signal down to a level a microcontroller pin can read. They are a poor way to power anything, because Vout sags as soon as a load draws current.</p>
      </div>
      <dl className="space-y-3 text-sm">
        {[
          ["Series", "Parts in one path, so the same current flows through each."],
          ["Load", "Anything that draws current from Vout."],
          ["Sag", "The drop in Vout when a load draws current."],
        ].map(([t, d]) => (
          <div key={t}><dt className="font-bold">{t}</dt><dd className="text-muted-foreground">{d}</dd></div>
        ))}
      </dl>
    </div>
  );
}

function Do({ r2, v, setR2 }: { r2: number; v: number; setR2: (n: number) => void }) {
  const hit = Math.abs(v - TARGET) < 0.08;
  return (
    <div className="grid items-center gap-8 md:grid-cols-2">
      <div className="space-y-4">
        <p className="max-w-prose">
          Challenge: set R2 so Vout lands on {TARGET} V, the level a 3.3 V microcontroller pin expects. The supply is {VIN} V and R1 is fixed at {R1} kΩ.
        </p>
        <div>
          <label htmlFor="r2" className="text-sm font-bold">R2: <span className="tabular-nums">{r2.toFixed(1)} kΩ</span></label>
          <input id="r2" type="range" min={1} max={47} step={0.1} value={r2}
                 onChange={(e) => setR2(Number(e.target.value))} className="mt-2 w-full accent-do" />
        </div>
        <p role="status" className="min-h-12 text-sm">
          {hit
            ? "3.3 V reached. Real resistors come in standard values, so you would pick the nearest one: 5.6 kΩ gives 3.23 V."
            : v < TARGET ? "Vout is below 3.3 V. Increase R2." : "Vout is above 3.3 V. Decrease R2."}
        </p>
      </div>
      <div className="space-y-3 text-center">
        <div className="font-display text-6xl font-semibold tabular-nums">{v.toFixed(2)} V</div>
        <p className="text-sm text-muted-foreground">Vout</p>
        <Button variant="outline" size="sm" onClick={() => setR2(10)}>Reset to 10 kΩ</Button>
      </div>
    </div>
  );
}