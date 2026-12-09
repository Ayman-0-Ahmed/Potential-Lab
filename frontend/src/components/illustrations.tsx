// Original vector art for Potential Lab. Colours come from the --lab-* tokens in index.css.
type Art = { className?: string };

const C = {
  sky: "var(--lab-sky)",
  tint: "var(--lab-tint)",
  mid: "var(--lab-mid)",
  blue: "var(--lab-blue)",
  deep: "var(--lab-deep)",
  sun: "var(--lab-sun)",
  white: "#fff",
};

export function LabMark({ className }: Art) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="8" fill={C.blue} />
      <path d="M11 8h6.5a5 5 0 0 1 0 10H14v6h-3z" fill="#fff" />
      <circle cx="17" cy="13" r="2" fill={C.blue} />
      <circle cx="24" cy="8.5" r="2.5" fill={C.sun} />
    </svg>
  );
}

/** One tablet, four panels: the four ways to take a lesson. */
export function HeroArt({ className }: Art) {
  const bars = [14, 26, 40, 24, 46, 30, 18, 34, 12];
  return (
    <svg viewBox="0 0 520 400" className={className} role="img"
         aria-label="A tablet showing one lesson as a video, audio, text and an interactive slider">
      <circle cx="260" cy="205" r="185" fill={C.tint} />
      <circle cx="440" cy="330" r="46" fill={C.mid} opacity=".35" />
      <ellipse cx="260" cy="372" rx="150" ry="13" fill={C.mid} opacity=".35" />

      {/* tablet */}
      <rect x="90" y="56" width="340" height="270" rx="28" fill={C.deep} />
      <rect x="106" y="72" width="308" height="238" rx="18" fill={C.white} />
      <rect x="240" y="326" width="40" height="24" fill={C.deep} />
      <rect x="205" y="348" width="110" height="10" rx="5" fill={C.deep} />

      {/* watch */}
      <rect x="118" y="84" width="140" height="104" rx="12" fill={C.tint} />
      <circle cx="188" cy="136" r="22" fill={C.blue} />
      <path d="M181 125v22l19-11z" fill="#fff" />

      {/* listen */}
      <rect x="268" y="84" width="140" height="104" rx="12" fill={C.tint} />
      {bars.map((h, i) => (
        <rect key={i} x={282 + i * 13} y={136 - h / 2} width="7" height={h} rx="3.5" fill={C.blue} />
      ))}

      {/* read */}
      <rect x="118" y="198" width="140" height="104" rx="12" fill={C.tint} />
      <rect x="132" y="214" width="70" height="9" rx="4.5" fill={C.deep} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x="132" y={234 + i * 16} width={i === 3 ? 62 : 112} height="6" rx="3" fill={C.mid} />
      ))}

      {/* do */}
      <rect x="268" y="198" width="140" height="104" rx="12" fill={C.tint} />
      <rect x="284" y="258" width="108" height="8" rx="4" fill={C.white} />
      <rect x="284" y="258" width="62" height="8" rx="4" fill={C.blue} />
      <circle cx="346" cy="262" r="13" fill={C.sun} stroke={C.deep} strokeWidth="3" />
      <rect x="300" y="218" width="76" height="22" rx="11" fill={C.deep} />
      <text x="338" y="233.5" textAnchor="middle" fontSize="12" fontWeight="600" fill="#fff">4.5 V</text>

      {/* floating bits */}
      <path d="M452 62l6 16 16 6-16 6-6 16-6-16-16-6 16-6z" fill={C.sun} />
      <circle cx="64" cy="300" r="22" fill={C.blue} />
      <path d="M54 300l7 7 12-14" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="70" cy="96" r="7" fill={C.sun} />
      <circle cx="484" cy="196" r="5" fill={C.deep} />
      <path d="M40 188h20M50 178v20" stroke={C.mid} strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

const Disc = () => <circle cx="60" cy="60" r="56" fill={C.tint} />;

export function WatchArt({ className }: Art) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <Disc />
      <rect x="20" y="32" width="80" height="54" rx="9" fill={C.deep} />
      <rect x="26" y="38" width="68" height="42" rx="5" fill={C.white} />
      <circle cx="60" cy="59" r="12" fill={C.blue} />
      <path d="M56 53v12l11-6z" fill="#fff" />
      <rect x="48" y="86" width="24" height="6" rx="3" fill={C.deep} />
      <circle cx="96" cy="28" r="5" fill={C.sun} />
    </svg>
  );
}

export function ListenArt({ className }: Art) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <Disc />
      <path d="M30 72a30 30 0 0 1 60 0" fill="none" stroke={C.deep} strokeWidth="8" strokeLinecap="round" />
      <rect x="22" y="66" width="16" height="28" rx="7" fill={C.blue} />
      <rect x="82" y="66" width="16" height="28" rx="7" fill={C.blue} />
      <path d="M52 62q8 8 0 16M62 56q13 14 0 28" fill="none" stroke={C.sun} strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

export function ReadArt({ className }: Art) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <Disc />
      <path d="M60 40L28 33v52l32 7z" fill={C.white} stroke={C.deep} strokeWidth="4" strokeLinejoin="round" />
      <path d="M60 40l32-7v52l-32 7z" fill={C.white} stroke={C.deep} strokeWidth="4" strokeLinejoin="round" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <path d={`M36 ${48 + i * 11}l17 3.5`} stroke={C.mid} strokeWidth="4" strokeLinecap="round" />
          <path d={`M84 ${48 + i * 11}l-17 3.5`} stroke={C.mid} strokeWidth="4" strokeLinecap="round" />
        </g>
      ))}
      <path d="M76 33v22l6-5 6 5V31z" fill={C.sun} />
    </svg>
  );
}

export function DoArt({ className }: Art) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <Disc />
      <path d="M50 24h20v24l22 38a7 7 0 0 1-6 10H34a7 7 0 0 1-6-10l22-38z" fill={C.white} stroke={C.deep} strokeWidth="4" strokeLinejoin="round" />
      <path d="M41 70h38l13 16a7 7 0 0 1-6 10H34a7 7 0 0 1-6-10z" fill={C.blue} />
      <circle cx="52" cy="82" r="4" fill={C.sun} />
      <circle cx="68" cy="88" r="3" fill="#fff" />
      <rect x="46" y="20" width="28" height="8" rx="4" fill={C.deep} />
    </svg>
  );
}

/** Laptop that keeps working while the cloud connection is down. */
export function OfflineArt({ className }: Art) {
  return (
    <svg viewBox="0 0 480 320" className={className} role="img"
         aria-label="A laptop running a lesson while the cloud connection is crossed out">
      <circle cx="220" cy="170" r="140" fill={C.tint} />
      <rect x="90" y="110" width="260" height="162" rx="14" fill={C.deep} />
      <rect x="102" y="122" width="236" height="138" rx="7" fill={C.white} />
      <path d="M62 276h316l-14 22a8 8 0 0 1-7 4H83a8 8 0 0 1-7-4z" fill={C.mid} />
      <rect x="116" y="136" width="108" height="76" rx="8" fill={C.tint} />
      <circle cx="170" cy="174" r="16" fill={C.blue} />
      <path d="M165 166v16l13-8z" fill="#fff" />
      <rect x="236" y="138" width="86" height="10" rx="5" fill={C.deep} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x="236" y={160 + i * 16} width={i === 2 ? 52 : 86} height="6" rx="3" fill={C.mid} />
      ))}
      <rect x="116" y="226" width="206" height="8" rx="4" fill={C.tint} />
      <rect x="116" y="226" width="120" height="8" rx="4" fill={C.blue} />

      {/* cloud, crossed out */}
      <path d="M352 118a26 26 0 0 1 3-52 36 36 0 0 1 69 8 23 23 0 0 1 2 44z" fill="none" stroke={C.deep}
            strokeWidth="5" strokeDasharray="2 11" strokeLinecap="round" />
      <path d="M356 132l66-80" stroke={C.sun} strokeWidth="8" strokeLinecap="round" />
      <circle cx="416" cy="226" r="22" fill={C.blue} />
      <path d="M406 226l7 7 12-14" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Rising steps with a flag: progress. */
export function SummitArt({ className }: Art) {
  const fills = [C.tint, C.mid, C.mid, C.white, C.white];
  const base = 270;
  return (
    <svg viewBox="0 0 480 300" className={className} aria-hidden>
      <circle cx="120" cy="90" r="46" fill={C.white} opacity=".12" />
      {fills.map((f, i) => {
        const top = base - (i + 1) * 38;
        return (
          <g key={i}>
            <rect x={30 + i * 84} y={top} width="84" height={base - top} rx="6" fill={f} />
            <circle cx={72 + i * 84} cy={top + 20} r="6" fill={i === 4 ? C.sun : C.blue} opacity={i === 4 ? 1 : 0.55} />
          </g>
        );
      })}
      <path d="M366 80V26" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M369 28l40 14-40 14z" fill={C.sun} />
      <path d="M62 120l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" fill={C.sun} />
      <circle cx="430" cy="150" r="5" fill="#fff" opacity=".6" />
    </svg>
  );
}
