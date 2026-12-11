import { useEffect, useState } from "react";

/** Cycles an index 0..n-1 on a timer. The viewer can pause, and can step by hand either way. */
export function useAutoStep(n: number, autoStart: boolean, everyMs: number) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(autoStart);
  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % n), everyMs);
    return () => window.clearInterval(t);
  }, [playing, n, everyMs]);
  const step = (d: number) => { setPlaying(false); setI((x) => (x + d + n) % n); };
  return { i, playing, setPlaying, step };
}
