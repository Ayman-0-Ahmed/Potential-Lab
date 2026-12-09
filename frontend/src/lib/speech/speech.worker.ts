/* eslint-disable @typescript-eslint/no-explicit-any */
// Everything heavy happens here so the page never stutters:
//   mic blocks -> Silero VAD (is someone talking?) -> phrase segmenter -> language detect -> Whisper
//
// Phrase-based streaming: a phrase is cut when you pause. While you are still talking we can show a
// quick "draft" of the phrase so far; when you pause, the full phrase is transcribed once more for the
// final, more accurate text. Language is detected per phrase, so you can switch between English and
// Bangla between phrases (Whisper decodes one language per phrase, not per word).
import { AutoModel, env, pipeline, Tensor } from "@huggingface/transformers";
import type { FromWorker, Lang, Settings, ToWorker } from "./protocol";

const ctx: any = self;
const post = (m: FromWorker) => ctx.postMessage(m);

// ---- Runtime setup: nothing is fetched from a CDN except the model files on first use ----
env.allowLocalModels = false;          // models come from the Hugging Face hub, then live in the browser cache
env.useBrowserCache = true;            // Cache API: works offline after the first download
{
  const nav: any = (self as any).navigator;
  const base = `${self.location.origin}/ort/ort-wasm-simd-threaded`;
  const suffix = nav?.gpu ? ".asyncify" : "";
  (env.backends.onnx as any).wasm.wasmPaths = { mjs: `${base}${suffix}.mjs`, wasm: `${base}${suffix}.wasm` };
}

const SR = 16000;
const FRAME = 512;                       // Silero VAD frame: 32 ms at 16 kHz
const FRAME_MS = (FRAME / SR) * 1000;
const PREROLL_FRAMES = 10;               // keep ~320 ms before speech starts so first syllables are not clipped
const MAX_SEGMENT_S = 27;                // Whisper takes 30 s windows; cut a little early
const MIN_SPEECH_MS = 250;
const START_PROB = 0.5, KEEP_PROB = 0.35;

let asr: any = null;
let multilingual = true;
let vad: any = null;
let vadState: any = null;
const vadSr = new Tensor("int64", BigInt64Array.from([BigInt(SR)]), []);

let settings: Settings = { language: "auto", pauseMs: 700, draft: true };

// ---------------- loading ----------------
async function load(modelId: string, deviceMode: "auto" | "webgpu" | "wasm") {
  const t0 = performance.now();
  const files = new Map<string, { loaded: number; total: number }>();
  const progress_callback = (e: any) => {
    if (e.status === "progress" && e.file) {
      files.set(e.file, { loaded: e.loaded ?? 0, total: e.total ?? 0 });
      let loaded = 0, total = 0;
      for (const f of files.values()) { loaded += f.loaded; total += f.total; }
      if (total > 0) post({ type: "progress", percent: Math.min(99, (loaded / total) * 100), file: e.file });
    }
  };

  let hasGpu = false;
  try { hasGpu = !!(await (self as any).navigator?.gpu?.requestAdapter?.()); } catch { /* no WebGPU */ }
  const tryGpu = deviceMode === "webgpu" || (deviceMode === "auto" && hasGpu);

  let device: "webgpu" | "wasm" = "wasm";
  if (tryGpu) {
    try {
      // The fp32 encoder + 4-bit decoder combination is the one that is reliable on WebGPU.
      asr = await pipeline("automatic-speech-recognition", modelId, {
        device: "webgpu", dtype: { encoder_model: "fp32", decoder_model_merged: "q4" }, progress_callback,
      } as any);
      device = "webgpu";
    } catch (e) {
      post({ type: "notice", message: `WebGPU failed (${(e as Error).message}). Using the CPU instead, which is slower.` });
      asr = null;
    }
  }
  if (!asr) {
    asr = await pipeline("automatic-speech-recognition", modelId, { device: "wasm", dtype: "q8", progress_callback } as any);
  }
  multilingual = !!asr.model?.generation_config?.is_multilingual;

  // Voice activity detection. If it cannot load we fall back to a simple loudness gate.
  let vadKind: "silero" | "energy" = "silero";
  try {
    vad = await AutoModel.from_pretrained("onnx-community/silero-vad", {
      config: { model_type: "custom" }, dtype: "fp32", device: "wasm", progress_callback,
    } as any);
    resetVad();
  } catch (e) {
    vad = null; vadKind = "energy";
    post({ type: "notice", message: `Silero VAD unavailable (${(e as Error).message}). Using a simple loudness detector.` });
  }

  // Warm-up: the first run compiles GPU shaders. Pay that cost now, not on your first sentence.
  try { await runAsr(new Float32Array(SR), "en"); } catch { /* not fatal */ }

  post({ type: "ready", model: modelId, device, multilingual, vad: vadKind, loadMs: Math.round(performance.now() - t0) });
}

function resetVad() {
  vadState = new Tensor("float32", new Float32Array(2 * 1 * 128), [2, 1, 128]);
}

// ---------------- ASR ----------------
async function runAsr(audio: Float32Array, lang: Lang): Promise<string> {
  const opts: any = { task: "transcribe", return_timestamps: false, num_beams: 1 };
  if (multilingual) opts.language = lang === "bn" ? "bengali" : "english";
  const out = await asr(audio, opts);
  const text = Array.isArray(out) ? out.map((o: any) => o.text).join(" ") : out.text;
  return String(text ?? "").trim();
}

/** English vs Bangla only: compare the two language-token logits after <|startoftranscript|>. */
async function detectLang(audio: Float32Array): Promise<{ lang: Lang; pBn: number } | null> {
  try {
    const gc = asr.model.generation_config;
    const enId = gc.lang_to_id["<|en|>"], bnId = gc.lang_to_id["<|bn|>"];
    const sot = gc.decoder_start_token_id ?? asr.tokenizer.convert_tokens_to_ids(["<|startoftranscript|>"])[0];
    const { input_features } = await asr.processor(audio);
    const decoder_input_ids = new Tensor("int64", BigInt64Array.from([BigInt(sot)]), [1, 1]);
    const out = await asr.model({ input_features, decoder_input_ids });
    const d = out.logits.data;
    const pBn = 1 / (1 + Math.exp(Number(d[enId]) - Number(d[bnId])));
    return { lang: pBn > 0.5 ? "bn" : "en", pBn };
  } catch (e) {
    post({ type: "notice", message: `Language detection failed (${(e as Error).message}). Keeping the previous language.` });
    return null;
  }
}

let lastLang: Lang = "en";
const segLang = new Map<number, Lang>();

async function resolveLang(id: number, audio: Float32Array, final: boolean): Promise<Lang> {
  if (settings.language !== "auto") return settings.language;
  if (!multilingual) return "en";
  const cached = segLang.get(id);
  if (cached && !final) return cached;
  const seconds = audio.length / SR;
  if (seconds < 0.8) return cached ?? lastLang;           // too short to trust
  const d = await detectLang(audio);
  if (!d) return cached ?? lastLang;
  // Stay with the previous language when the model is unsure (probability within 0.5 +- 0.15).
  const unsure = Math.abs(d.pBn - 0.5) < 0.15;
  const lang = unsure ? (cached ?? lastLang) : d.lang;
  if (seconds >= 1.5) segLang.set(id, lang);
  return lang;
}

// Whisper tends to invent these on near-silence. Only dropped when the phrase was very short.
const HALLUCINATIONS = /^(thank you\.?|thanks( for watching)?\.?|you\.?|bye\.?|ধন্যবাদ\.?|\.+)$/i;

// ---------------- job queue (one Whisper call at a time) ----------------
type Job = { kind: "draft" | "final"; id: number; audio: Float32Array; endedAt: number; speechMs: number };
const queue: Job[] = [];
let running = false;
let lastDraftEnd = 0, lastDraftMs = 0;

function enqueue(job: Job): boolean {
  if (job.kind === "draft" && (running || queue.length)) return false; // drafts only when the worker is idle
  queue.push(job);
  void pump();
  return true;
}

async function pump() {
  if (running) return;
  running = true; post({ type: "busy", busy: true });
  try {
    while (queue.length) {
      const job = queue.shift()!;
      try { await runJob(job); }
      catch (e) {
        if (job.kind === "draft") lastDraftEnd = performance.now(); // never leave drafts blocked after a failure
        post({ type: "error", message: `Transcription failed: ${(e as Error).message}` });
      }
    }
  } finally { running = false; post({ type: "busy", busy: false }); }
}

async function runJob(job: Job) {
  const t0 = performance.now();
  const final = job.kind === "final";
  const lang = await resolveLang(job.id, job.audio, final);
  let text = await runAsr(job.audio, lang);
  const decodeMs = Math.round(performance.now() - t0);

  if (final) {
    if (job.speechMs < 1500 && HALLUCINATIONS.test(text)) text = "";
    lastLang = lang; segLang.delete(job.id);
    if (text) post({ type: "final", id: job.id, text, lang, audioMs: Math.round(job.audio.length / SR * 1000), latencyMs: Math.round(performance.now() - job.endedAt), decodeMs });
    else post({ type: "final", id: job.id, text: "", lang, audioMs: 0, latencyMs: 0, decodeMs }); // lets the page clear the draft
  } else {
    lastDraftEnd = performance.now(); lastDraftMs = decodeMs;
    if (text) post({ type: "draft", id: job.id, text, lang });
  }
}

// ---------------- segmenter ----------------
let speaking = false, segId = 0, startRun = 0, silenceFrames = 0, speechFrames = 0;
let preroll: Float32Array[] = [];
let seg: Float32Array[] = [];
let carry = new Float32Array(0);
let noiseFloor = 0.005;
let lastVadPost = 0;

async function frameProb(f: Float32Array): Promise<number> {
  if (vad) {
    const input = new Tensor("float32", f, [1, f.length]);
    const out = await vad({ input, sr: vadSr, state: vadState });
    vadState = out.stateN;
    return Number(out.output.data[0]);
  }
  // loudness fallback
  let s = 0; for (let i = 0; i < f.length; i++) s += f[i] * f[i];
  const rms = Math.sqrt(s / f.length);
  if (rms < noiseFloor) noiseFloor = rms; else noiseFloor += (rms - noiseFloor) * 0.002;
  return rms > Math.max(0.012, noiseFloor * 3) ? 0.9 : 0.05;
}

const concat = (frames: Float32Array[], count = frames.length) => {
  const out = new Float32Array(count * FRAME);
  for (let i = 0; i < count; i++) out.set(frames[i], i * FRAME);
  return out;
};

function endSegment(forced: boolean) {
  const keepTail = 6;                                   // ~190 ms of trailing silence is enough context
  const trim = Math.max(0, silenceFrames - keepTail);
  const count = seg.length - trim;
  const speechMs = speechFrames * FRAME_MS;               // frames the VAD flagged as speech, not pre-roll
  const id = segId;
  if (speechMs >= MIN_SPEECH_MS && count > 0) {
    // endedAt = the moment you actually stopped talking (the pause we waited out is part of what you feel).
    enqueue({ kind: "final", id, audio: concat(seg, count), endedAt: performance.now() - (forced ? 0 : silenceFrames * FRAME_MS), speechMs });
  } else {
    post({ type: "final", id, text: "", lang: lastLang, audioMs: 0, latencyMs: 0, decodeMs: 0 });
  }
  seg = []; silenceFrames = 0; speechFrames = 0;
  if (forced) { segId++; post({ type: "speech-start", id: segId }); }   // keep talking, new phrase
  else { speaking = false; startRun = 0; }
}

async function processFrame(f: Float32Array) {
  const prob = await frameProb(f);
  const isSpeech = prob > (speaking ? KEEP_PROB : START_PROB);

  const now = performance.now();
  if (now - lastVadPost > 80) { lastVadPost = now; post({ type: "vad", prob, speaking }); }

  if (!speaking) {
    preroll.push(f); if (preroll.length > PREROLL_FRAMES) preroll.shift();
    startRun = isSpeech ? startRun + 1 : 0;
    if (startRun >= 2) {                                 // two frames in a row = real speech, not a click
      speaking = true; segId++; seg = preroll; preroll = []; silenceFrames = 0; speechFrames = startRun; lastDraftEnd = now;
      post({ type: "speech-start", id: segId });
    }
    return;
  }

  seg.push(f);
  silenceFrames = isSpeech ? 0 : silenceFrames + 1;
  if (isSpeech) speechFrames++;

  if (silenceFrames * FRAME_MS >= settings.pauseMs) { endSegment(false); return; }
  if (seg.length * FRAME_MS >= MAX_SEGMENT_S * 1000) { endSegment(true); return; }

  // Live draft: re-read the phrase so far, but never let drafts pile up (duty cycle <= ~50%).
  const gap = Math.max(900, lastDraftMs);
  if (settings.draft && seg.length * FRAME_MS >= 900 && silenceFrames === 0 && now - lastDraftEnd >= gap) {
    if (enqueue({ kind: "draft", id: segId, audio: concat(seg), endedAt: now, speechMs: 0 })) {
      lastDraftEnd = Infinity;                           // blocked until this draft reports back
    }
  }
}

let chain: Promise<void> = Promise.resolve();
function onAudio(samples: Float32Array) {
  chain = chain.then(async () => {
    let buf = samples;
    if (carry.length) { buf = new Float32Array(carry.length + samples.length); buf.set(carry); buf.set(samples, carry.length); }
    let i = 0;
    for (; i + FRAME <= buf.length; i += FRAME) await processFrame(buf.slice(i, i + FRAME));
    carry = buf.slice(i);
  }).catch((e) => post({ type: "error", message: `Audio processing failed: ${(e as Error).message}` }));
}

function startListening() {
  chain = chain.then(() => { speaking = false; startRun = 0; silenceFrames = 0; speechFrames = 0; seg = []; preroll = []; carry = new Float32Array(0); if (vad) resetVad(); });
}
function stopListening() {
  chain = chain.then(() => { if (speaking) endSegment(false); preroll = []; carry = new Float32Array(0); });
}

ctx.onmessage = (e: MessageEvent<ToWorker>) => {
  const m = e.data;
  switch (m.type) {
    case "load": load(m.model, m.device).catch((err) => post({ type: "error", message: `Could not load the model: ${err?.message ?? err}` })); break;
    case "config": settings = m.settings; break;
    case "start": startListening(); break;
    case "stop": stopListening(); break;
    case "audio": onAudio(m.samples); break;
  }
};
