import { useCallback, useEffect, useRef, useState } from "react";
import type { DeviceMode, FromWorker, Lang, Settings, ToWorker } from "./protocol";

export type Segment = { id: number; text: string; lang: Lang; audioMs: number; latencyMs: number; decodeMs: number };
export type Phase = "idle" | "loading" | "ready" | "error";
export type Info = { model: string; device: "webgpu" | "wasm"; multilingual: boolean; vad: "silero" | "energy"; loadMs: number };

export function speechSupport() {
  const problems: string[] = [];
  if (!window.isSecureContext) problems.push("The microphone needs HTTPS or localhost.");
  if (!navigator.mediaDevices?.getUserMedia) problems.push("This browser has no microphone access.");
  if (typeof AudioWorkletNode === "undefined") problems.push("This browser has no AudioWorklet support.");
  if (typeof Worker === "undefined") problems.push("This browser has no Web Worker support.");
  return problems;
}

export function useSpeech(settings: Settings) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [percent, setPercent] = useState(0);
  const [info, setInfo] = useState<Info | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [level, setLevel] = useState(0);
  const [busy, setBusy] = useState(false);
  const [segments, setSegments] = useState<Segment[]>([]);
  const [draft, setDraft] = useState<{ id: number; text: string; lang: Lang } | null>(null);

  const worker = useRef<Worker | null>(null);
  const mic = useRef<{ stream: MediaStream; ctx: AudioContext } | null>(null);
  const settingsRef = useRef(settings);
  const finished = useRef(new Set<number>());   // phrases already finalised: ignore late drafts for them

  const send = useCallback((m: ToWorker, transfer: Transferable[] = []) => worker.current?.postMessage(m, transfer), []);

  const stopMic = useCallback(() => {
    const m = mic.current; mic.current = null;
    if (!m) return;
    m.stream.getTracks().forEach((t) => t.stop());
    void m.ctx.close();
  }, []);

  const handle = useCallback((m: FromWorker) => {
    switch (m.type) {
      case "progress": setPercent(m.percent); break;
      case "ready":
        setInfo({ model: m.model, device: m.device, multilingual: m.multilingual, vad: m.vad, loadMs: m.loadMs });
        setPercent(100); setPhase("ready");
        worker.current?.postMessage({ type: "config", settings: settingsRef.current } satisfies ToWorker);
        break;
      case "error": setError(m.message); setPhase((p) => (p === "loading" ? "error" : p)); break;
      case "notice": setNotice(m.message); break;
      case "vad": setLevel(m.prob); setSpeaking(m.speaking); break;
      case "busy": setBusy(m.busy); break;
      case "speech-start": setDraft(null); break;
      case "draft": if (!finished.current.has(m.id)) setDraft({ id: m.id, text: m.text, lang: m.lang }); break;
      case "final":
        finished.current.add(m.id);
        setDraft((d) => (d && d.id === m.id ? null : d));
        if (m.text) setSegments((s) => [...s, { id: m.id, text: m.text, lang: m.lang, audioMs: m.audioMs, latencyMs: m.latencyMs, decodeMs: m.decodeMs }]);
        break;
    }
  }, []);

  const load = useCallback((model: string, device: DeviceMode) => {
    worker.current?.terminate();
    stopMic(); setListening(false); setSpeaking(false); setBusy(false); setDraft(null);
    setError(null); setNotice(null); setInfo(null); setPercent(0); setPhase("loading");
    const w = new Worker(new URL("./speech.worker.ts", import.meta.url), { type: "module" });
    w.onmessage = (e: MessageEvent<FromWorker>) => handle(e.data);
    w.onerror = (e) => { setError(e.message || "The speech worker crashed."); setPhase("error"); };
    worker.current = w;
    send({ type: "load", model, device });
  }, [handle, send, stopMic]);

  // Settings that can change while listening.
  useEffect(() => {
    settingsRef.current = settings;
    send({ type: "config", settings });
  }, [settings, send]);

  const start = useCallback(async () => {
    if (phase !== "ready" || mic.current) return;
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      const ctx = new AudioContext({ latencyHint: "interactive" });
      await ctx.audioWorklet.addModule("/audio-worklet/pcm-capture.js");
      const src = ctx.createMediaStreamSource(stream);
      const node = new AudioWorkletNode(ctx, "pcm-capture", { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1 });
      node.port.onmessage = (e: MessageEvent<Float32Array>) => send({ type: "audio", samples: e.data }, [e.data.buffer]);
      const mute = ctx.createGain(); mute.gain.value = 0;      // keeps the graph running without playing the mic back
      src.connect(node); node.connect(mute); mute.connect(ctx.destination);
      mic.current = { stream, ctx };
      send({ type: "start" });
      setListening(true);
    } catch (e) {
      const err = e as DOMException;
      setError(err.name === "NotAllowedError" ? "Microphone permission was denied. Allow it in the browser's site settings." : `Could not start the microphone: ${err.message}`);
    }
  }, [phase, send]);

  const stop = useCallback(() => {
    stopMic();
    send({ type: "stop" });
    setListening(false); setSpeaking(false); setLevel(0);
  }, [send, stopMic]);

  const clear = useCallback(() => { setSegments([]); setDraft(null); finished.current.clear(); }, []);

  useEffect(() => () => { worker.current?.terminate(); stopMic(); }, [stopMic]);

  return { phase, percent, info, error, notice, listening, speaking, level, busy, segments, draft, load, start, stop, clear };
}
