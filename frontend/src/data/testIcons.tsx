import type { ReactNode } from "react";

// 15 original flat vector icons for the visual memory test. Each is drawn on a 64x64 grid with
// the Potential Lab palette (plus the teal/magenta lesson hues for extra variety), and has a
// distinct silhouette so two icons are never confused at a glance.
const BLUE = "var(--lab-blue)";
const DEEP = "var(--lab-deep)";
const MID = "var(--lab-mid)";
const TINT = "var(--lab-tint)";
const SUN = "var(--lab-sun)";
const TEAL = "var(--do)";
const PINK = "var(--listen)";
const WHITE = "#fff";

export type TestIcon = { id: string; label: string; art: ReactNode };

export const TEST_ICONS: TestIcon[] = [
  {
    id: "rocket", label: "Rocket",
    art: (<>
      <path d="M23 30l-10 12 10-3z" fill={DEEP} /><path d="M41 30l10 12-10-3z" fill={DEEP} />
      <path d="M32 5c9 7 12 18 9 33H23C20 23 23 12 32 5z" fill={BLUE} />
      <circle cx="32" cy="23" r="5.5" fill={WHITE} stroke={DEEP} strokeWidth="2.5" />
      <rect x="23" y="36" width="18" height="5" rx="2" fill={DEEP} />
      <path d="M27 43h10l-5 15z" fill={SUN} />
    </>),
  },
  {
    id: "anchor", label: "Anchor",
    art: (<>
      <circle cx="32" cy="12" r="5" fill="none" stroke={DEEP} strokeWidth="4" />
      <rect x="30" y="17" width="4" height="35" rx="2" fill={DEEP} />
      <rect x="21" y="23" width="22" height="4" rx="2" fill={DEEP} />
      <path d="M11 38c1 11 10 17 21 17s20-6 21-17" fill="none" stroke={BLUE} strokeWidth="5" strokeLinecap="round" />
      <path d="M5 40l7-8 6 9z" fill={BLUE} /><path d="M59 40l-7-8-6 9z" fill={BLUE} />
    </>),
  },
  {
    id: "key", label: "Key",
    art: (<>
      <circle cx="19" cy="32" r="12" fill="none" stroke={BLUE} strokeWidth="7" />
      <circle cx="19" cy="32" r="3" fill={SUN} />
      <rect x="29" y="29" width="29" height="6" rx="3" fill={DEEP} />
      <rect x="44" y="35" width="6" height="10" rx="1.5" fill={SUN} />
      <rect x="53" y="35" width="5" height="7" rx="1.5" fill={SUN} />
    </>),
  },
  {
    id: "umbrella", label: "Umbrella",
    art: (<>
      <path d="M8 34a24 24 0 0 1 48 0 6 6 0 0 1-12 0 6 6 0 0 1-12 0 6 6 0 0 1-12 0 6 6 0 0 1-12 0z" fill={BLUE} />
      <path d="M32 10c-9 6-10 16-8 28M32 10c9 6 10 16 8 28" fill="none" stroke={MID} strokeWidth="2.5" />
      <rect x="30.5" y="34" width="3" height="19" rx="1.5" fill={DEEP} />
      <path d="M32 53v3a4.5 4.5 0 0 1-9 0" fill="none" stroke={DEEP} strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="8" r="2.5" fill={SUN} />
    </>),
  },
  {
    id: "bulb", label: "Light bulb",
    art: (<>
      <path d="M32 3v5M11 11l4 4M53 11l-4 4M5 28h5M54 28h5" stroke={MID} strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="27" r="16" fill={SUN} />
      <path d="M26 31l6-9 6 9" fill="none" stroke={DEEP} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="24" y="42" width="16" height="6" rx="2.5" fill={DEEP} />
      <rect x="26" y="49" width="12" height="6" rx="3" fill={DEEP} />
    </>),
  },
  {
    id: "cactus", label: "Cactus",
    art: (<>
      <path d="M26 31h-7a4 4 0 0 1-4-4v-8" fill="none" stroke={TEAL} strokeWidth="7" strokeLinecap="round" />
      <path d="M38 25h7a4 4 0 0 0 4-4v-9" fill="none" stroke={TEAL} strokeWidth="7" strokeLinecap="round" />
      <rect x="25" y="7" width="14" height="42" rx="7" fill={TEAL} />
      <path d="M32 12v32" stroke={WHITE} strokeWidth="2" strokeLinecap="round" opacity=".45" />
      <path d="M19 46h26l-3 14H22z" fill={BLUE} />
      <circle cx="32" cy="6" r="2.5" fill={PINK} />
    </>),
  },
  {
    id: "kite", label: "Kite",
    art: (<>
      <path d="M32 5L15 27l17 27z" fill={PINK} /><path d="M32 5l17 22-17 27z" fill={BLUE} />
      <path d="M15 27h34M32 5v49" stroke={WHITE} strokeWidth="2" />
      <path d="M32 54c-7 3 7 5 0 9" fill="none" stroke={DEEP} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="30" cy="58" r="2.5" fill={SUN} />
    </>),
  },
  {
    id: "teapot", label: "Teapot",
    art: (<>
      <path d="M13 31c-9-1-9 14 1 15" fill="none" stroke={DEEP} strokeWidth="4" strokeLinecap="round" />
      <path d="M49 36c7-1 9-8 11-13" fill="none" stroke={BLUE} strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="32" cy="38" rx="19" ry="15" fill={BLUE} />
      <path d="M14 38h36" stroke={WHITE} strokeWidth="2.5" opacity=".6" />
      <ellipse cx="32" cy="24" rx="10" ry="3.5" fill={DEEP} />
      <circle cx="32" cy="18.5" r="3.5" fill={SUN} />
      <rect x="19" y="51" width="26" height="4.5" rx="2.2" fill={DEEP} />
    </>),
  },
  {
    id: "mountain", label: "Mountain",
    art: (<>
      <circle cx="49" cy="15" r="7" fill={SUN} />
      <path d="M3 54L26 15l15 24 7-9 13 24z" fill={BLUE} />
      <path d="M26 15l-8 14 5-3 3 5 3-5 5 3z" fill={WHITE} />
      <path d="M3 54h58" stroke={DEEP} strokeWidth="4" strokeLinecap="round" />
    </>),
  },
  {
    id: "sailboat", label: "Sailboat",
    art: (<>
      <rect x="30.5" y="7" width="3" height="36" rx="1.5" fill={DEEP} />
      <path d="M35 9v31h18z" fill={BLUE} /><path d="M29 17v23H13z" fill={SUN} />
      <path d="M7 44h50l-8 11H15z" fill={DEEP} />
      <path d="M5 60q5-4 10 0t10 0t10 0t10 0t10 0t10 0" fill="none" stroke={MID} strokeWidth="2.5" strokeLinecap="round" />
    </>),
  },
  {
    id: "fish", label: "Fish",
    art: (<>
      <path d="M44 32l15-13v26z" fill={DEEP} />
      <ellipse cx="27" cy="32" rx="21" ry="14" fill={BLUE} />
      <path d="M25 19l8-9 4 12z" fill={MID} />
      <path d="M32 21v22" stroke={WHITE} strokeWidth="2.5" opacity=".6" />
      <path d="M20 24c-3 5-3 11 0 16" fill="none" stroke={DEEP} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="14" cy="29" r="3" fill={WHITE} /><circle cx="13.5" cy="29" r="1.4" fill={DEEP} />
    </>),
  },
  {
    id: "bell", label: "Bell",
    art: (<>
      <circle cx="32" cy="6" r="3.5" fill={DEEP} />
      <path d="M32 8c-9 0-14 7-14 17v9l-7 9h42l-7-9v-9C46 15 41 8 32 8z" fill={SUN} />
      <path d="M24 25c1-6 4-9 8-10" fill="none" stroke={WHITE} strokeWidth="3" strokeLinecap="round" />
      <rect x="11" y="43" width="42" height="4" rx="2" fill={DEEP} />
      <circle cx="32" cy="53" r="5" fill={DEEP} />
    </>),
  },
  {
    id: "plane", label: "Paper plane",
    art: (<>
      <path d="M5 30L59 8 31 39z" fill={BLUE} />
      <path d="M31 39L59 8 41 57z" fill={MID} />
      <path d="M31 39l-3 15 9-10z" fill={DEEP} />
    </>),
  },
  {
    id: "moon", label: "Moon",
    art: (<>
      <path d="M40 7a25 25 0 1 0 17 41A21 21 0 0 1 40 7z" fill={SUN} />
      <path d="M50 12l1.8 4.6 4.6 1.8-4.6 1.8L50 25l-1.8-4.8-4.6-1.8 4.6-1.8z" fill={MID} />
      <path d="M56 32l1.2 3 3 1.2-3 1.2L56 40l-1.2-2.6-3-1.2 3-1.2z" fill={DEEP} />
    </>),
  },
  {
    id: "hourglass", label: "Hourglass",
    art: (<>
      <path d="M17 12h30c0 12-9 16-9 20s9 8 9 20H17c0-12 9-16 9-20s-9-8-9-20z" fill={TINT} stroke={DEEP} strokeWidth="3" strokeLinejoin="round" />
      <path d="M22 15h20c-1 5-5 8-10 11-5-3-9-6-10-11z" fill={SUN} />
      <path d="M32 28v14" stroke={SUN} strokeWidth="2.5" />
      <path d="M23 49c2-7 6-9 9-9s7 2 9 9z" fill={SUN} />
      <rect x="12" y="6" width="40" height="6" rx="3" fill={DEEP} /><rect x="12" y="52" width="40" height="6" rx="3" fill={DEEP} />
    </>),
  },
];

export const ICON_IDS = TEST_ICONS.map((i) => i.id);
