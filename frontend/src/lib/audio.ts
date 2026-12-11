// Sound helpers: speech synthesis (works offline with the voices installed on the device) and
// simple tones from the Web Audio API. Only one thing plays at a time.
export const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";

let ctx: AudioContext | null = null;
let stopCurrent: (() => void) | null = null;

/** Stops whatever is playing (speech or tones). Safe to call any time. */
export function stopAudio() {
  stopCurrent?.(); stopCurrent = null;
  if (canSpeak()) window.speechSynthesis.cancel();
}

function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
  return voices.find((v) => v.localService) ?? voices[0];
}

/** Read text aloud, sentence by sentence (long single utterances cut out early in some browsers). Resolves when done or stopped. */
export function speak(text: string, opts: { rate?: number; lang?: string } = {}): Promise<void> {
  stopAudio();
  if (!canSpeak()) return Promise.resolve();
  const lang = opts.lang ?? "en-US";
  const parts = text.match(/[^.!?]+[.!?]*/g)?.map((s) => s.trim()).filter(Boolean) ?? [text];
  return new Promise((resolve) => {
    let cancelled = false;
    const finish = () => { if (stopCurrent === cancel) stopCurrent = null; resolve(); };
    const cancel = () => { cancelled = true; window.speechSynthesis.cancel(); finish(); };
    stopCurrent = cancel;
    const next = (i: number) => {
      if (cancelled) return;
      if (i >= parts.length) { finish(); return; }
      const u = new SpeechSynthesisUtterance(parts[i]);
      u.lang = lang; u.rate = opts.rate ?? 0.95;
      const v = pickVoice(lang); if (v) u.voice = v;
      u.onend = () => next(i + 1);
      u.onerror = () => finish();
      window.speechSynthesis.speak(u);
    };
    next(0);
  });
}

/** Speak digits one per `everyMs`, calling onDigit(index) as each starts. Resolves after the last one finishes. */
export function speakTimed(words: string[], everyMs: number, onDigit?: (i: number) => void, opts: { rate?: number } = {}): Promise<void> {
  stopAudio();
  return new Promise((resolve, reject) => {
    if (!canSpeak()) { reject(new Error("no-speech")); return; }
    const timers: number[] = [];
    let ended = 0, failed = false;
    const cancel = () => { timers.forEach(window.clearTimeout); window.speechSynthesis.cancel(); stopCurrent = null; resolve(); };
    stopCurrent = cancel;
    const fail = () => { if (failed) return; failed = true; timers.forEach(window.clearTimeout); stopCurrent = null; reject(new Error("speech-failed")); };
    words.forEach((w, i) => {
      timers.push(window.setTimeout(() => {
        const u = new SpeechSynthesisUtterance(w);
        u.lang = "en-US"; u.rate = opts.rate ?? 0.9;
        const v = pickVoice("en"); if (v) u.voice = v;
        u.onstart = () => onDigit?.(i);
        u.onend = () => { if (++ended === words.length) { stopCurrent = null; window.setTimeout(resolve, 300); } };
        u.onerror = (e) => { if (e.error !== "canceled" && e.error !== "interrupted") fail(); };
        window.speechSynthesis.speak(u);
      }, i * everyMs));
    });
  });
}

/* ---------------- tones ---------------- */

export const HIGH = 660, LOW = 220; // 1 = high beep, 0 = low beep

function audio(): AudioContext {
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export type ToneStep = { at: number; dur: number; freq: number; wave: OscillatorType; gain: number };

/** Schedule tones (times in seconds from now). Returns a promise that resolves at the end, and stops early via stopAudio(). */
export function playTones(steps: ToneStep[], onAt?: { at: number; fn: () => void }[]): Promise<void> {
  stopAudio();
  const ac = audio();
  const t0 = ac.currentTime + 0.08;
  const nodes: OscillatorNode[] = [];
  const timers: number[] = [];
  let end = 0;
  for (const s of steps) {
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = s.wave; osc.frequency.value = s.freq;
    g.gain.setValueAtTime(0, t0 + s.at);
    g.gain.linearRampToValueAtTime(s.gain, t0 + s.at + 0.015);
    g.gain.setValueAtTime(s.gain, t0 + s.at + s.dur - 0.03);
    g.gain.linearRampToValueAtTime(0, t0 + s.at + s.dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0 + s.at); osc.stop(t0 + s.at + s.dur + 0.02);
    nodes.push(osc);
    end = Math.max(end, s.at + s.dur);
  }
  return new Promise((resolve) => {
    const done = () => { timers.forEach(window.clearTimeout); if (stopCurrent === cancel) stopCurrent = null; resolve(); };
    const cancel = () => { nodes.forEach((n) => { try { n.stop(); } catch { /* already stopped */ } }); done(); };
    stopCurrent = cancel;
    onAt?.forEach(({ at, fn }) => timers.push(window.setTimeout(fn, at * 1000 + 80)));
    timers.push(window.setTimeout(done, end * 1000 + 160));
  });
}

/** Sonify truth-table rows: input beeps (sine), a pause, then a longer triangle-wave beep for the output. 1 is high, 0 is low. */
export function rowTones(rows: { a: 0 | 1; b: 0 | 1 | null; out: 0 | 1 }[], onRow?: (i: number) => void): Promise<void> {
  const steps: ToneStep[] = [];
  const marks: { at: number; fn: () => void }[] = [];
  let t = 0;
  rows.forEach((r, i) => {
    marks.push({ at: t, fn: () => onRow?.(i) });
    steps.push({ at: t, dur: 0.26, freq: r.a ? HIGH : LOW, wave: "sine", gain: 0.2 }); t += 0.34;
    if (r.b !== null) { steps.push({ at: t, dur: 0.26, freq: r.b ? HIGH : LOW, wave: "sine", gain: 0.2 }); t += 0.34; }
    t += 0.26;
    steps.push({ at: t, dur: 0.55, freq: r.out ? HIGH : LOW, wave: "triangle", gain: 0.3 }); t += 0.55 + 0.75;
  });
  marks.push({ at: t - 0.4, fn: () => onRow?.(-1) });
  return playTones(steps, marks);
}
