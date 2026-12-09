import { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, Check, Copy, Cpu, Download, Info, Loader2, Mic, Square, Trash2, Zap } from "lucide-react";
import { MODELS, type DeviceMode, type LangMode, type Settings } from "@/lib/speech/protocol";
import { speechSupport, useSpeech } from "@/lib/speech/useSpeech";
import { cn } from "@/lib/utils";

/** useState that remembers its value on this device. */
function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try { const raw = localStorage.getItem(key); return raw === null ? initial : (JSON.parse(raw) as T); }
    catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ } }, [key, value]);
  return [value, setValue] as const;
}

const LANGS: { id: LangMode; label: string; hint: string }[] = [
  { id: "auto", label: "Auto", hint: "English + বাংলা" },
  { id: "en", label: "English", hint: "Always English" },
  { id: "bn", label: "বাংলা", hint: "Always Bangla" },
];

const FIELD = "h-12 w-full rounded-2xl border-2 border-lab-tint bg-white px-4 text-base outline-none hover:border-lab-mid focus-visible:border-lab-blue disabled:opacity-50";
const PILL = "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lab-blue";

const LangChip = ({ lang }: { lang: "en" | "bn" }) => (
  <span className={cn("mt-1 inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-xs font-semibold", lang === "bn" ? "bg-listen/15 text-listen-ink" : "bg-watch/15 text-watch-ink")}>
    {lang === "bn" ? "বাংলা" : "EN"}
  </span>
);

export default function SpeechPage() {
  const problems = useMemo(() => speechSupport(), []);
  const [modelId, setModelId] = useStored("speech.model", MODELS[1].id);
  const [custom, setCustom] = useStored("speech.custom", "");
  const [device, setDevice] = useStored<DeviceMode>("speech.device", "auto");
  const [language, setLanguage] = useStored<LangMode>("speech.language", "auto");
  const [pauseMs, setPauseMs] = useStored("speech.pause", 700);
  const [draftOn, setDraftOn] = useStored("speech.draft", true);
  const [copied, setCopied] = useState(false);

  const settings = useMemo<Settings>(() => ({ language, pauseMs, draft: draftOn }), [language, pauseMs, draftOn]);
  const sp = useSpeech(settings);

  const chosen = custom.trim() || modelId;
  const option = MODELS.find((m) => m.id === modelId);
  const loading = sp.phase === "loading";
  const ready = sp.phase === "ready";
  const englishOnly = ready && sp.info && !sp.info.multilingual;
  const lowBangla = !custom.trim() && (modelId.endsWith("tiny") || modelId.endsWith("base") || modelId.endsWith(".en")) && language !== "en";

  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "nearest" }); }, [sp.segments.length, sp.draft?.text]);

  const last = sp.segments.at(-1);
  const avgDecode = sp.segments.length ? Math.round(sp.segments.reduce((n, s) => n + s.decodeMs, 0) / sp.segments.length) : null;
  const fullText = sp.segments.map((s) => s.text).join("\n");

  async function copy() {
    try { await navigator.clipboard.writeText(fullText); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* blocked */ }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([fullText], { type: "text/plain;charset=utf-8" }));
    Object.assign(document.createElement("a"), { href: url, download: "transcript.txt" }).click();
    URL.revokeObjectURL(url);
  }

  const status = !ready ? (loading ? "Loading the model…" : "Load the model to begin")
    : !sp.listening ? "Ready. Press the microphone to start."
    : sp.speaking ? "Hearing you…"
    : sp.busy ? "Transcribing…"
    : "Listening. Start speaking.";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Voice to text</h1>
        <p className="mt-2 max-w-2xl text-lg text-lab-muted">
          Speech recognition that runs on this device, in English and বাংলা. Your audio never leaves the browser.
        </p>
      </div>

      {problems.length > 0 && (
        <div role="alert" className="flex items-start gap-3 rounded-3xl bg-destructive/10 p-5 text-destructive">
          <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden />
          <ul className="space-y-1">{problems.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[22rem_1fr]">
        {/* ---------- setup ---------- */}
        <section aria-labelledby="setup-h" className="h-fit space-y-6 rounded-3xl bg-white p-6 ring-1 ring-lab-tint">
          <h2 id="setup-h" className="text-xl font-semibold">Setup</h2>

          <div className="space-y-2">
            <label htmlFor="model" className="text-sm font-semibold">Model</label>
            <select id="model" className={FIELD} value={modelId} onChange={(e) => setModelId(e.target.value)} disabled={loading}>
              {MODELS.map((m) => <option key={m.id} value={m.id}>{m.label} ({m.size})</option>)}
            </select>
            <p className="text-sm text-lab-muted">{custom.trim() ? "Using your custom model id." : option?.note}</p>
            <details className="text-sm">
              <summary className="cursor-pointer text-lab-muted underline underline-offset-4">Use a different model</summary>
              <input aria-label="Custom model id" placeholder="e.g. onnx-community/whisper-small" value={custom}
                     onChange={(e) => setCustom(e.target.value)} className={cn(FIELD, "mt-2 h-10 text-sm")} disabled={loading} />
              <p className="mt-1 text-lab-muted">Any Whisper model with ONNX weights on Hugging Face. A Bangla fine-tune will beat the stock models.</p>
            </details>
          </div>

          <div className="space-y-2">
            <label htmlFor="device" className="text-sm font-semibold">Run on</label>
            <select id="device" className={FIELD} value={device} onChange={(e) => setDevice(e.target.value as DeviceMode)} disabled={loading}>
              <option value="auto">Automatic (GPU if available)</option>
              <option value="webgpu">GPU (WebGPU)</option>
              <option value="wasm">CPU (slower)</option>
            </select>
          </div>

          <button type="button" disabled={loading || problems.length > 0} onClick={() => sp.load(chosen, device)}
                  className={cn(PILL, "w-full bg-lab-blue py-3 text-base text-white hover:bg-lab-deep")}>
            {loading ? <><Loader2 className="size-5 animate-spin" aria-hidden /> Loading…</> : ready ? "Reload model" : "Load model"}
          </button>

          {loading && (
            <div>
              <div className="h-2.5 overflow-hidden rounded-full bg-lab-tint" role="progressbar" aria-label="Model download"
                   aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(sp.percent)}>
                <div className="h-full rounded-full bg-lab-blue transition-[width]" style={{ width: `${sp.percent}%` }} />
              </div>
              <p className="mt-2 text-sm text-lab-muted">
                {sp.percent < 1 ? "Starting…" : `${Math.round(sp.percent)}%`} · The first load downloads the model. After that it opens from this device, even offline.
              </p>
            </div>
          )}

          {ready && sp.info && (
            <p role="status" className="flex items-start gap-2 rounded-2xl bg-do/15 px-4 py-3 text-sm text-do-ink">
              <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>Ready in {(sp.info.loadMs / 1000).toFixed(1)} s on {sp.info.device === "webgpu" ? "GPU" : "CPU"}.</span>
            </p>
          )}

          <hr className="border-lab-tint" />

          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Language</legend>
            <div className="grid grid-cols-3 gap-2">
              {LANGS.map((l) => {
                const on = language === l.id;
                return (
                  <label key={l.id} className={cn("cursor-pointer rounded-2xl border-2 px-2 py-2.5 text-center has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-lab-blue",
                                                  on ? "border-lab-blue bg-lab-sky" : "border-lab-tint hover:border-lab-mid")}>
                    <input type="radio" name="language" className="sr-only" checked={on} onChange={() => setLanguage(l.id)} />
                    <span className={cn("block text-sm font-semibold", l.id === "bn" && "font-bn")}>{l.label}</span>
                    <span className={cn("block text-xs text-lab-muted", l.id !== "en" && "font-bn")}>{l.hint}</span>
                  </label>
                );
              })}
            </div>
            <p className="text-xs text-lab-muted">
              Auto picks the language for each phrase, so switch languages after a pause. Mixing both inside one sentence is not reliable.
            </p>
            {englishOnly && language !== "en" && <p className="text-sm text-read-ink">This model is English only. Choose a multilingual model for Bangla.</p>}
            {lowBangla && <p className="text-sm text-read-ink">For Bangla, the Small model is noticeably better than {option?.label}.</p>}
          </fieldset>

          <div className="space-y-2">
            <label htmlFor="pause" className="flex items-baseline justify-between text-sm font-semibold">
              <span>Pause that ends a phrase</span><span className="tabular-nums text-lab-muted">{pauseMs} ms</span>
            </label>
            <input id="pause" type="range" min={400} max={1500} step={50} value={pauseMs}
                   onChange={(e) => setPauseMs(Number(e.target.value))} className="w-full accent-lab-blue" />
            <p className="text-xs text-lab-muted">Shorter gives text sooner but may split sentences.</p>
          </div>

          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" checked={draftOn} onChange={(e) => setDraftOn(e.target.checked)} className="mt-1 size-4 accent-lab-blue" />
            <span>
              <span className="block text-sm font-semibold">Live draft while speaking</span>
              <span className="block text-xs text-lab-muted">Shows words as you talk, then corrects them when you pause. Uses more GPU/CPU.</span>
            </span>
          </label>
        </section>

        {/* ---------- record + transcript ---------- */}
        <div className="min-w-0 space-y-6">
          <section aria-label="Microphone" className="flex flex-wrap items-center gap-6 rounded-3xl bg-lab-blue p-6 text-white md:p-8">
            <div className="relative flex size-24 shrink-0 items-center justify-center">
              <span className="absolute inset-0 rounded-full bg-white/20 transition-transform duration-75"
                    style={{ transform: `scale(${sp.listening ? 1 + sp.level * 0.35 : 1})` }} aria-hidden />
              <button type="button" disabled={!ready} onClick={sp.listening ? sp.stop : sp.start}
                      aria-label={sp.listening ? "Stop listening" : "Start listening"}
                      className={cn("relative flex size-20 items-center justify-center rounded-full text-lab-deep transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:opacity-40",
                                    sp.listening ? "bg-white hover:bg-lab-sky" : "bg-lab-sun hover:brightness-95")}>
                {sp.listening ? <Square className="size-7 fill-current" aria-hidden /> : <Mic className="size-8" aria-hidden />}
              </button>
            </div>
            <div className="min-w-0 flex-1">
              <p role="status" className="text-xl font-semibold">{status}</p>
              <p className="mt-1 text-white/80">
                {ready ? (language === "auto" ? "Speak English or বাংলা. Pause between languages." : language === "bn" ? "বাংলায় বলুন।" : "Speak in English.") : "Pick a model on the left, then load it."}
              </p>
            </div>
          </section>

          {sp.error && (
            <p role="alert" className="flex items-start gap-2 rounded-2xl bg-destructive/10 px-4 py-3 text-destructive">
              <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden /> {sp.error}
            </p>
          )}
          {sp.notice && (
            <p role="status" className="flex items-start gap-2 rounded-2xl bg-read/15 px-4 py-3 text-read-ink">
              <Info className="mt-0.5 size-5 shrink-0" aria-hidden /> {sp.notice}
            </p>
          )}

          <section aria-labelledby="transcript-h" className="rounded-3xl bg-white ring-1 ring-lab-tint">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-lab-tint px-6 py-4">
              <h2 id="transcript-h" className="text-xl font-semibold">Transcript</h2>
              <div className="flex gap-2">
                <button type="button" onClick={copy} disabled={!fullText} className={cn(PILL, "border-2 border-lab-tint bg-white hover:border-lab-blue")}>
                  {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />} {copied ? "Copied" : "Copy"}
                </button>
                <button type="button" onClick={download} disabled={!fullText} className={cn(PILL, "border-2 border-lab-tint bg-white hover:border-lab-blue")}>
                  <Download className="size-4" aria-hidden /> Save
                </button>
                <button type="button" onClick={sp.clear} disabled={!fullText && !sp.draft} className={cn(PILL, "text-lab-muted hover:bg-lab-sky")}>
                  <Trash2 className="size-4" aria-hidden /> Clear
                </button>
              </div>
            </div>

            <div className="max-h-[28rem] min-h-64 overflow-y-auto px-6 py-5">
              {sp.segments.length === 0 && !sp.draft ? (
                <p className="py-10 text-center text-lab-muted">
                  {ready ? "Your words will appear here." : "Load a model, then press the microphone."}
                </p>
              ) : (
                <ul className="space-y-4" role="log" aria-live="polite" aria-label="Transcript">
                  {sp.segments.map((s) => (
                    <li key={s.id} className="flex items-start gap-3">
                      <LangChip lang={s.lang} />
                      <p lang={s.lang} className={cn("min-w-0 flex-1 text-lg leading-relaxed", s.lang === "bn" && "font-bn")}>{s.text}</p>
                      <span className="mt-1.5 shrink-0 text-xs tabular-nums text-lab-muted" title="Time from when you stopped speaking to the final text">
                        {(s.latencyMs / 1000).toFixed(1)} s
                      </span>
                    </li>
                  ))}
                  {sp.draft && (
                    <li className="flex items-start gap-3 opacity-60" aria-hidden>
                      <LangChip lang={sp.draft.lang} />
                      <p lang={sp.draft.lang} className={cn("min-w-0 flex-1 text-lg italic leading-relaxed", sp.draft.lang === "bn" && "font-bn")}>{sp.draft.text}</p>
                      <span className="mt-1.5 shrink-0 text-xs text-lab-muted">draft</span>
                    </li>
                  )}
                </ul>
              )}
              <div ref={endRef} />
            </div>
          </section>

          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { icon: Cpu, label: "Running on", value: sp.info ? (sp.info.device === "webgpu" ? "GPU" : "CPU") : "—" },
              { icon: Zap, label: "Last text after", value: last ? `${(last.latencyMs / 1000).toFixed(1)} s` : "—" },
              { icon: Zap, label: "Avg. decode", value: avgDecode !== null ? `${avgDecode} ms` : "—" },
              { icon: Mic, label: "Voice detector", value: sp.info ? (sp.info.vad === "silero" ? "Silero" : "Loudness") : "—" },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-2xl bg-white p-4 ring-1 ring-lab-tint">
                <dt className="flex items-center gap-1.5 text-xs text-lab-muted"><Icon className="size-3.5" aria-hidden /> {label}</dt>
                <dd className="mt-1 text-lg font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
