import type { ReactNode } from "react";
import { Grad, Spark } from "@/components/iconParts";

// 15 original vector icons for the visual memory test, drawn on a 96x96 grid.
// Palette: the Potential Lab blues (30%) with sun-yellow accents (10%) and a cyan from the same
// family. Each icon has gradients and shading for depth, plus its own looping animation, driven by
// the .ti-* classes in components/testIcons.css (only active when the parent has .ti-animate).
// Gradient ids get a per-instance prefix `u` so several copies of one icon can share a page.
const DEEP = "var(--lab-deep)";
const BLUE = "var(--lab-blue)";
const MID = "var(--lab-mid)";
const TINT = "var(--lab-tint)";
const SUN = "var(--lab-sun)";
const BLUE2 = "#3F72EE";
const NAVY = "#1B3F94";
const CYAN = "#22B8CF";
const CYAN2 = "#0E8FA6";
const SUNL = "#FFD76B";
const SUN2 = "#F59E0B";
const WHITE = "#fff";

const url = (u: string, k: string) => `url(#${u}${k})`;
const polar = (cx: number, cy: number, r: number, deg: number) =>
  [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)] as const;

export type TestIcon = { id: string; label: string; art: (u: string) => ReactNode };

export const TEST_ICONS: TestIcon[] = [
  {
    id: "rocket", label: "Rocket",
    art: (u) => (<>
      <defs>
        <Grad id={`${u}b`} a={BLUE2} b={BLUE} dir="h" />
        <Grad id={`${u}f`} a={SUNL} b={SUN2} />
        <Grad id={`${u}d`} a={NAVY} b={DEEP} />
      </defs>
      <Spark x={16} y={24} fill={SUN} />
      <Spark x={80} y={34} s={0.8} fill={MID} delay=".6s" />
      <Spark x={78} y={76} s={0.6} fill={SUN2} delay="1.1s" />
      <g className="ti-bob">
        <path className="ti-flame" d="M40 70 Q48 98 56 70Z" fill={url(u, "f")} />
        <path className="ti-flame" d="M44 70 Q48 88 52 70Z" fill={SUNL} style={{ animationDelay: ".12s" }} />
        <path d="M36 50 C27 52 21 61 20 74 L35 66Z" fill={url(u, "d")} />
        <path d="M60 50 C69 52 75 61 76 74 L61 66Z" fill={url(u, "d")} />
        <path d="M48 8 C61 19 66 36 62 64 L34 64 C30 36 35 19 48 8Z" fill={url(u, "b")} />
        <path d="M48 8 C61 19 66 36 62 64 L53 64 C56 38 54 20 48 8Z" fill={DEEP} opacity=".22" />
        <path d="M48 8 C42 13 39 19 37 27 L59 27 C57 19 54 13 48 8Z" fill={url(u, "f")} />
        <circle cx="48" cy="42" r="9" fill={DEEP} />
        <circle cx="48" cy="42" r="6.5" fill={TINT} />
        <path d="M44 40 A5 5 0 0 1 49 37" stroke={WHITE} strokeWidth="2" fill="none" strokeLinecap="round" />
        <rect x="34" y="54" width="28" height="6" fill={DEEP} />
        <path d="M40 64 H56 L53 71 H43Z" fill={NAVY} />
      </g>
    </>),
  },
  {
    id: "anchor", label: "Anchor",
    art: (u) => (<>
      <defs>
        <Grad id={`${u}s`} a={NAVY} b={DEEP} dir="h" />
        <Grad id={`${u}a`} a={BLUE2} b={BLUE} />
      </defs>
      <g className="ti-swing">
        <rect x="45" y="19" width="6" height="62" rx="3" fill={url(u, "s")} />
        <rect x="31" y="28" width="34" height="6" rx="3" fill={DEEP} />
        <circle cx="30" cy="31" r="4.5" fill={SUN} /><circle cx="66" cy="31" r="4.5" fill={SUN} />
        <path d="M17 56 C19 72 33 81 48 81 C63 81 77 72 79 56" fill="none" stroke={url(u, "a")} strokeWidth="7" strokeLinecap="round" />
        <path d="M9 57 L19 38 L28 59Z" fill={BLUE2} /><path d="M87 57 L77 38 L68 59Z" fill={BLUE2} />
        <circle cx="48" cy="13" r="7" fill="none" stroke={DEEP} strokeWidth="4.5" />
        <path d="M48 20 C58 24 58 31 48 34 C38 37 38 44 48 47" fill="none" stroke={SUN} strokeWidth="3.5" strokeLinecap="round" />
      </g>
      <circle className="ti-rise" cx="84" cy="80" r="3" fill="none" stroke={MID} strokeWidth="1.8" />
      <circle className="ti-rise" cx="90" cy="70" r="2" fill="none" stroke={MID} strokeWidth="1.5" style={{ animationDelay: ".9s" }} />
      <circle className="ti-rise" cx="8" cy="74" r="2.5" fill="none" stroke={MID} strokeWidth="1.6" style={{ animationDelay: "1.6s" }} />
    </>),
  },
  {
    id: "key", label: "Key",
    art: (u) => (<>
      <defs>
        <Grad id={`${u}s`} a={SUNL} b={SUN2} />
        <Grad id={`${u}m`} a={NAVY} b={DEEP} />
      </defs>
      <g className="ti-tilt">
        <circle cx="28" cy="48" r="19" fill={url(u, "s")} />
        <circle cx="28" cy="48" r="9" fill={WHITE} stroke={SUN2} strokeWidth="2" />
        {[0, 60, 120, 180, 240, 300].map((deg) => {
          const [x, y] = polar(28, 48, 14.5, deg + 30);
          return <circle key={deg} cx={x} cy={y} r="1.8" fill={SUN2} opacity=".7" />;
        })}
        <rect x="46" y="44" width="46" height="8" rx="4" fill={url(u, "m")} />
        <rect x="50" y="45.2" width="36" height="2" rx="1" fill={WHITE} opacity=".3" />
        <rect x="44" y="40" width="6" height="16" rx="3" fill={BLUE} />
        <rect x="68" y="52" width="7" height="12" rx="1.5" fill={BLUE} />
        <rect x="79" y="52" width="6" height="8" rx="1.5" fill={BLUE2} />
      </g>
      <Spark x={21} y={38} s={0.6} fill={WHITE} />
      <Spark x={78} y={28} fill={SUN} delay=".5s" />
      <Spark x={86} y={74} s={0.6} fill={MID} delay="1.1s" />
    </>),
  },
  {
    id: "umbrella", label: "Umbrella",
    art: (u) => (<>
      <defs><Grad id={`${u}c`} a={BLUE2} b={BLUE} dir="h" /></defs>
      <path className="ti-rain" d="M8 28 v6" stroke={CYAN} strokeWidth="3" strokeLinecap="round" />
      <path className="ti-rain" d="M89 36 v6" stroke={CYAN} strokeWidth="3" strokeLinecap="round" style={{ animationDelay: ".4s" }} />
      <path className="ti-rain" d="M72 4 v6" stroke={CYAN} strokeWidth="3" strokeLinecap="round" style={{ animationDelay: ".8s" }} />
      <path className="ti-rain" d="M24 4 v6" stroke={CYAN} strokeWidth="3" strokeLinecap="round" style={{ animationDelay: ".2s" }} />
      <rect x="46.5" y="50" width="3" height="28" rx="1.5" fill={DEEP} />
      <path d="M48 78 v4 a6 6 0 0 1 -12 0" fill="none" stroke={DEEP} strokeWidth="4" strokeLinecap="round" />
      <g className="ti-pop">
        <path d="M10 50 C10 28 27 14 48 14 S86 28 86 50 C80 44 74 44 68 50 C62 44 54 44 48 50 C42 44 34 44 28 50 C22 44 16 44 10 50Z" fill={url(u, "c")} />
        <path d="M48 14 C40 22 34 34 28 50 C34 44 42 44 48 50 C54 44 62 44 68 50 C62 34 56 22 48 14Z" fill={MID} opacity=".5" />
        <path d="M48 14 C60 14 86 28 86 50 C80 44 74 44 68 50 C62 34 56 22 48 14Z" fill={DEEP} opacity=".14" />
        <path d="M48 14 C40 22 34 34 28 50 M48 14 C56 22 62 34 68 50 M48 14 V50" stroke={NAVY} strokeWidth="1.5" opacity=".45" fill="none" />
        <rect x="46.5" y="9" width="3" height="8" rx="1.5" fill={DEEP} />
        <circle cx="48" cy="8" r="2.8" fill={SUN} />
      </g>
    </>),
  },
  {
    id: "bulb", label: "Light bulb",
    art: (u) => (<>
      <defs>
        <Grad id={`${u}g`} a={SUNL} b={SUN} />
        <Grad id={`${u}n`} a={NAVY} b={DEEP} dir="h" />
      </defs>
      <circle className="ti-glow" cx="48" cy="38" r="30" fill={SUN} opacity=".22" />
      <g className="ti-rays" stroke={SUN2} strokeWidth="4" strokeLinecap="round">
        {[-90, -135, -45, 0, 180, 45, 135].map((deg) => {
          const [x1, y1] = polar(48, 38, 27, deg);
          const [x2, y2] = polar(48, 38, 33, deg);
          return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
      </g>
      <path d="M36 56 C30 49 28 44 28 38 A20 20 0 1 1 68 38 C68 44 66 49 60 56 C58 59 58 61 58 63 L38 63 C38 61 38 59 36 56Z" fill={url(u, "g")} />
      <path d="M35 30 C36 24 41 20 47 19" stroke={WHITE} strokeWidth="4" strokeLinecap="round" fill="none" opacity=".8" />
      <path className="ti-flick" d="M42 63 V52 L48 44 L54 52 V63" fill="none" stroke={DEEP} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="38" y="63" width="20" height="7" rx="2.5" fill={url(u, "n")} />
      <path d="M39 66.5 H57" stroke={WHITE} strokeWidth="1" opacity=".35" />
      <rect x="40" y="71" width="16" height="6" rx="3" fill={DEEP} />
      <rect x="44" y="77" width="8" height="5" rx="2.5" fill={DEEP} />
    </>),
  },
  {
    id: "cactus", label: "Cactus",
    art: (u) => (<>
      <defs>
        <Grad id={`${u}c`} a={CYAN} b={CYAN2} dir="h" />
        <Grad id={`${u}p`} a={BLUE2} b={BLUE} />
      </defs>
      <g className="ti-sway">
        <path d="M38 52 H30 Q24 52 24 46 V36" fill="none" stroke={CYAN} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M58 44 H66 Q72 44 72 38 V30" fill="none" stroke={CYAN2} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="36" y="18" width="24" height="52" rx="12" fill={url(u, "c")} />
        <path d="M48 24 V64 M42 26 V62 M54 26 V62" stroke={CYAN2} strokeWidth="2" strokeLinecap="round" opacity=".5" />
        <g stroke={WHITE} strokeWidth="1.8" strokeLinecap="round" opacity=".9">
          <path d="M40 32 l-3 -2 M56 36 l3 -2 M40 46 l-3 -2 M56 52 l3 -2 M40 58 l-3 -2 M24 38 l-3 -1 M72 32 l3 -1 M48 30 v-3" />
        </g>
        <g className="ti-bloom">
          {[0, 72, 144, 216, 288].map((deg) => {
            const [x, y] = polar(48, 15, 4.8, deg - 90);
            return <circle key={deg} cx={x} cy={y} r="3.6" fill={SUN} />;
          })}
          <circle cx="48" cy="15" r="3" fill={SUN2} />
        </g>
      </g>
      <path d="M30 68 H66 L62 90 H34Z" fill={url(u, "p")} />
      <rect x="26" y="63" width="44" height="9" rx="4" fill={BLUE2} />
      <path d="M32 78 H64" stroke={SUN} strokeWidth="3.2" strokeLinecap="round" />
    </>),
  },
  {
    id: "kite", label: "Kite",
    art: (u) => (<>
      <defs><Grad id={`${u}y`} a={SUNL} b={SUN2} /></defs>
      <g className="ti-kite">
        <path d="M48 8 L22 36 L48 36Z" fill={BLUE2} />
        <path d="M48 8 L74 36 L48 36Z" fill={BLUE} />
        <path d="M22 36 L48 70 L48 36Z" fill={url(u, "y")} />
        <path d="M74 36 L48 70 L48 36Z" fill={SUN2} />
        <path d="M48 8 L74 36 L48 70 L22 36Z" fill="none" stroke={DEEP} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M48 8 V70 M22 36 H74" stroke={WHITE} strokeWidth="1.8" opacity=".9" />
        <circle cx="48" cy="36" r="3" fill={WHITE} stroke={DEEP} strokeWidth="1.5" />
        <g className="ti-tailwave">
          <path d="M48 70 C38 74 58 78 48 82 C40 86 56 90 48 93" fill="none" stroke={DEEP} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M43 77 l5 2.5 l5 -2.5 v6 l-5 -2.5 l-5 2.5z" fill={BLUE} />
          <path d="M43 87 l5 2.5 l5 -2.5 v5 l-5 -2.2 l-5 2.2z" fill={SUN} />
        </g>
      </g>
      <Spark x={16} y={16} s={0.7} fill={MID} delay=".3s" />
      <Spark x={82} y={14} s={0.6} fill={SUN} delay=".9s" />
    </>),
  },
  {
    id: "teapot", label: "Teapot",
    art: (u) => (<>
      <defs>
        <Grad id={`${u}b`} a={BLUE2} b={NAVY} />
        <Grad id={`${u}n`} a={NAVY} b={DEEP} />
      </defs>
      <path className="ti-steam" d="M40 18 C34 13 46 10 40 4" fill="none" stroke={MID} strokeWidth="3" strokeLinecap="round" />
      <path className="ti-steam" d="M50 18 C44 13 56 10 50 4" fill="none" stroke={MID} strokeWidth="3" strokeLinecap="round" style={{ animationDelay: ".9s" }} />
      <path className="ti-steam" d="M60 18 C54 13 66 10 60 4" fill="none" stroke={MID} strokeWidth="3" strokeLinecap="round" style={{ animationDelay: "1.8s" }} />
      <path d="M24 46 C8 44 8 70 26 68" fill="none" stroke={DEEP} strokeWidth="6" strokeLinecap="round" />
      <path d="M70 46 C80 44 84 38 88 30 L92 34 C90 46 80 58 70 62Z" fill={BLUE2} />
      <path d="M20 56 C20 40 32 32 48 32 C64 32 76 40 76 56 C76 70 66 80 48 80 C30 80 20 70 20 56Z" fill={url(u, "b")} />
      <path d="M27 50 C28 43 33 38 40 36" stroke={WHITE} strokeWidth="3.5" strokeLinecap="round" fill="none" opacity=".4" />
      <path d="M21 52 C34 59 62 59 75 52" fill="none" stroke={SUN} strokeWidth="4" strokeLinecap="round" />
      <circle cx="38" cy="66" r="2" fill={SUN} /><circle cx="48" cy="68" r="2" fill={SUN} /><circle cx="58" cy="66" r="2" fill={SUN} />
      <g className="ti-rattle">
        <path d="M34 32 C36 26 60 26 62 32Z" fill={url(u, "n")} />
        <circle cx="48" cy="22.5" r="4.5" fill={SUN} />
        <circle cx="46.8" cy="21.2" r="1.4" fill={WHITE} opacity=".8" />
      </g>
      <rect x="30" y="80" width="36" height="6" rx="3" fill={DEEP} />
    </>),
  },
  {
    id: "mountain", label: "Mountain",
    art: (u) => (<>
      <defs>
        <Grad id={`${u}m`} a={BLUE2} b={NAVY} />
        <Grad id={`${u}s`} a={SUNL} b={SUN2} />
      </defs>
      <g className="ti-sunspin" stroke={SUN2} strokeWidth="3" strokeLinecap="round">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
          const [x1, y1] = polar(74, 22, 12, deg);
          const [x2, y2] = polar(74, 22, 16, deg);
          return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
      </g>
      <circle cx="74" cy="22" r="8.5" fill={url(u, "s")} />
      <g className="ti-drift">
        <circle cx="22" cy="20" r="6" fill={TINT} /><circle cx="32" cy="19" r="7.5" fill={TINT} />
        <rect x="14" y="20" width="28" height="7" rx="3.5" fill={TINT} />
      </g>
      <path d="M30 78 L54 38 L78 78Z" fill={MID} />
      <path d="M54 38 L46 51 L50 49 L54 53 L58 49 L62 51Z" fill={WHITE} />
      <path d="M6 82 L34 30 L50 56 L58 46 L90 82Z" fill={url(u, "m")} />
      <path d="M34 30 L44 82 H90 L58 46 L50 56Z" fill={DEEP} opacity=".28" />
      <path d="M34 30 L26 45 L31 42 L34 47 L38 42 L42 45Z" fill={WHITE} />
      <Spark x={36} y={36} s={0.5} fill={WHITE} delay=".4s" />
      <rect x="4" y="80" width="88" height="6" rx="3" fill={DEEP} />
    </>),
  },
  {
    id: "sailboat", label: "Sailboat",
    art: (u) => (<>
      <defs>
        <Grad id={`${u}h`} a={NAVY} b={DEEP} />
        <Grad id={`${u}j`} a={SUNL} b={SUN2} />
        <Grad id={`${u}s`} a={WHITE} b={TINT} dir="h" />
        <clipPath id={`${u}w`}><rect x="6" y="80" width="84" height="14" rx="7" /></clipPath>
      </defs>
      <g className="ti-boat">
        <rect x="47" y="10" width="3.5" height="52" rx="1.7" fill={DEEP} />
        <path className="ti-flag" d="M50 10 L63 14 L50 18Z" fill={SUN} />
        <path d="M52 18 C70 31 76 46 78 58 H52Z" fill={url(u, "s")} stroke={DEEP} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M52 30 C62 36 68 44 70 58 M52 42 C58 46 62 50 64 58" stroke={MID} strokeWidth="1.3" fill="none" />
        <path d="M45 24 C34 35 26 47 22 58 H45Z" fill={url(u, "j")} stroke={DEEP} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M12 62 H84 C82 74 74 82 64 82 H32 C22 82 14 74 12 62Z" fill={url(u, "h")} />
        <path d="M13.6 69 H82.4" stroke={SUN} strokeWidth="3" />
        <circle cx="34" cy="76" r="2.2" fill={TINT} /><circle cx="48" cy="76" r="2.2" fill={TINT} /><circle cx="62" cy="76" r="2.2" fill={TINT} />
      </g>
      <g clipPath={url(u, "w")}><g className="ti-wave"><path d="M-24 87 q6 -6 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke={MID} strokeWidth="3" strokeLinecap="round" /></g>
      <g className="ti-wave2"><path d="M-24 91 q6 -6 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke={BLUE} strokeWidth="3" strokeLinecap="round" /></g></g>
    </>),
  },
  {
    id: "fish", label: "Fish",
    art: (u) => (<>
      <defs>
        <Grad id={`${u}b`} a={BLUE2} b={NAVY} />
        <Grad id={`${u}t`} a={SUNL} b={SUN2} dir="h" />
      </defs>
      <circle className="ti-rise" cx="10" cy="40" r="3" fill="none" stroke={MID} strokeWidth="1.8" />
      <circle className="ti-rise" cx="16" cy="30" r="2" fill="none" stroke={MID} strokeWidth="1.5" style={{ animationDelay: "1s" }} />
      <g className="ti-swim">
        <g className="ti-fishtail">
          <path d="M62 48 C70 40 78 30 88 26 C85 38 85 58 88 70 C78 66 70 56 62 48Z" fill={url(u, "t")} />
          <path d="M70 48 L84 40 M70 48 L84 56" stroke={SUN2} strokeWidth="1.4" opacity=".6" fill="none" />
        </g>
        <path className="ti-fin" d="M36 29 C40 16 52 14 58 18 C54 22 52 26 52 31Z" fill={MID} />
        <path d="M10 48 C16 30 36 24 54 30 C62 34 66 42 66 48 C66 54 62 62 54 66 C36 72 16 66 10 48Z" fill={url(u, "b")} />
        <path d="M14 52 C26 62 48 66 58 60 C50 70 24 72 14 52Z" fill={TINT} opacity=".55" />
        <path d="M34 37 C30 45 30 53 34 61" stroke={DEEP} strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <path d="M42 40 q4 4 0 8 M48 46 q4 4 0 8 M42 52 q4 4 0 8 M54 40 q4 4 0 8" stroke={MID} strokeWidth="1.5" fill="none" strokeLinecap="round" opacity=".7" />
        <path className="ti-fin2" d="M42 56 C38 64 42 68 48 66 C48 62 46 58 42 56Z" fill={MID} />
        <circle cx="23" cy="44" r="5.5" fill={WHITE} /><circle cx="22" cy="44" r="3" fill={DEEP} /><circle cx="21" cy="42.8" r="1" fill={WHITE} />
        <path d="M11 50 q4 2 7 0" stroke={DEEP} strokeWidth="1.6" strokeLinecap="round" fill="none" />
      </g>
    </>),
  },
  {
    id: "bell", label: "Bell",
    art: (u) => (<>
      <defs><Grad id={`${u}g`} a={SUNL} b={SUN2} dir="h" /></defs>
      <path className="ti-pulse" d="M10 42 q-6 8 0 16" fill="none" stroke={MID} strokeWidth="3" strokeLinecap="round" />
      <path className="ti-pulse" d="M86 42 q6 8 0 16" fill="none" stroke={MID} strokeWidth="3" strokeLinecap="round" />
      <path className="ti-pulse" d="M4 38 q-8 12 0 24" fill="none" stroke={MID} strokeWidth="2.2" strokeLinecap="round" style={{ animationDelay: ".35s" }} />
      <path className="ti-pulse" d="M92 38 q8 12 0 24" fill="none" stroke={MID} strokeWidth="2.2" strokeLinecap="round" style={{ animationDelay: ".35s" }} />
      <g className="ti-ring">
        <path d="M42 15 C42 6 54 6 54 15" fill="none" stroke={DEEP} strokeWidth="3.5" strokeLinecap="round" />
        <path d="M48 14 C32 14 26 28 26 42 V54 L16 66 H80 L70 54 V42 C70 28 64 14 48 14Z" fill={url(u, "g")} />
        <path d="M60 18 C67 24 70 33 70 42 V54 L80 66 H70 L60 54Z" fill={SUN2} opacity=".45" />
        <path d="M34 30 C35 24 40 20 46 19" stroke={WHITE} strokeWidth="4" strokeLinecap="round" fill="none" opacity=".85" />
        <path d="M26.5 50 C40 55 56 55 69.5 50" fill="none" stroke={BLUE} strokeWidth="3.5" strokeLinecap="round" />
        <rect x="14" y="64" width="68" height="7" rx="3.5" fill={DEEP} />
        <rect x="18" y="65.5" width="30" height="1.6" rx=".8" fill={WHITE} opacity=".3" />
      </g>
      <g className="ti-clap"><path d="M48 71 V76" stroke={DEEP} strokeWidth="2.5" /><circle cx="48" cy="81" r="6" fill={DEEP} /><circle cx="46" cy="79" r="1.8" fill={WHITE} opacity=".4" /></g>
    </>),
  },
  {
    id: "plane", label: "Paper plane",
    art: (u) => (<>
      <defs>
        <Grad id={`${u}a`} a={BLUE2} b={BLUE} dir="h" />
        <Grad id={`${u}b`} a={BLUE} b={NAVY} />
      </defs>
      <path className="ti-dash" d="M6 78 C22 80 24 62 40 60" fill="none" stroke={MID} strokeWidth="3" strokeLinecap="round" strokeDasharray="3 6" />
      <g className="ti-glide">
        <path d="M14 44 L88 12 L44 56Z" fill={url(u, "a")} />
        <path d="M44 56 L88 12 L56 82Z" fill={url(u, "b")} />
        <path d="M14 44 L88 12 L58 36Z" fill={WHITE} opacity=".22" />
        <path d="M44 56 L52 82 L60 66Z" fill={DEEP} opacity=".55" />
        <path d="M88 12 L44 56" stroke={SUN} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M44 56 L36 68 L50 63Z" fill={MID} />
      </g>
      <Spark x={22} y={18} s={0.7} fill={SUN} delay=".4s" />
      <Spark x={84} y={70} s={0.6} fill={MID} delay="1s" />
    </>),
  },
  {
    id: "moon", label: "Moon",
    art: (u) => (<>
      <defs><Grad id={`${u}g`} a={SUNL} b={SUN2} /></defs>
      <g className="ti-rock">
        <path d="M47.8 19.1 A31 31 0 1 0 71.8 67.1 A27 27 0 0 1 47.8 19.1Z" fill={url(u, "g")} />
        <circle cx="24" cy="50" r="4.5" fill={SUN2} opacity=".45" />
        <circle cx="29" cy="32" r="3" fill={SUN2} opacity=".45" />
        <circle cx="31" cy="67" r="3.4" fill={SUN2} opacity=".45" />
        <path d="M20 40 C22 31 29 24 38 21" stroke={WHITE} strokeWidth="3" strokeLinecap="round" fill="none" opacity=".6" />
      </g>
      <Spark x={72} y={26} s={1.2} fill={MID} />
      <Spark x={86} y={48} s={0.7} fill={DEEP} delay=".7s" />
      <Spark x={68} y={78} s={0.8} fill={BLUE} delay="1.3s" />
      <circle className="ti-twinkle" cx="84" cy="16" r="2" fill={SUN2} style={{ animationDelay: ".4s" }} />
    </>),
  },
  {
    id: "hourglass", label: "Hourglass",
    art: (u) => (<>
      <defs>
        <Grad id={`${u}s`} a={SUNL} b={SUN2} />
        <Grad id={`${u}p`} a={NAVY} b={DEEP} />
      </defs>
      <rect x="22" y="14" width="3.5" height="68" rx="1.7" fill={NAVY} /><rect x="70.5" y="14" width="3.5" height="68" rx="1.7" fill={NAVY} />
      <path d="M26 16 H70 C70 34 56 42 56 48 C56 54 70 62 70 80 H26 C26 62 40 54 40 48 C40 42 26 34 26 16Z" fill={TINT} fillOpacity=".55" stroke={DEEP} strokeWidth="3" strokeLinejoin="round" />
      <path className="ti-sandtop" d="M31 20 H65 C63 32 54 38 50 42 H46 C42 38 33 32 31 20Z" fill={url(u, "s")} />
      <path className="ti-stream" d="M48 42 V72" stroke={SUN2} strokeWidth="2" strokeDasharray="3 3" />
      <path className="ti-sandbot" d="M30 77 C34 63 44 59 48 59 C52 59 62 63 66 77Z" fill={url(u, "s")} />
      <path d="M31 22 C32 32 38 38 43 44" stroke={WHITE} strokeWidth="3" strokeLinecap="round" fill="none" opacity=".7" />
      <rect x="16" y="6" width="64" height="9" rx="4.5" fill={url(u, "p")} /><rect x="16" y="81" width="64" height="9" rx="4.5" fill={url(u, "p")} />
      <rect x="22" y="8" width="26" height="2" rx="1" fill={WHITE} opacity=".25" />
    </>),
  },
];

export const ICON_IDS = TEST_ICONS.map((i) => i.id);
