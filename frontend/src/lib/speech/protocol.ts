export type Lang = "en" | "bn";
export type LangMode = "auto" | Lang;
export type DeviceMode = "auto" | "webgpu" | "wasm";

export type ModelOption = { id: string; label: string; size: string; note: string };

// Sizes are approximate (WebGPU build: fp32 encoder + 4-bit decoder).
export const MODELS: ModelOption[] = [
  { id: "onnx-community/whisper-tiny", label: "Tiny", size: "~60 MB", note: "Fastest. English is fine, Bangla is rough." },
  { id: "onnx-community/whisper-base", label: "Base", size: "~150 MB", note: "Good English. Bangla is usable for short phrases." },
  { id: "onnx-community/whisper-small", label: "Small", size: "~450 MB", note: "Best Bangla of these. Wants a GPU for live use." },
  { id: "onnx-community/whisper-base.en", label: "Base, English only", size: "~150 MB", note: "A little better and faster for English. No Bangla." },
];

export type Settings = {
  language: LangMode;
  pauseMs: number;   // silence that ends a phrase
  draft: boolean;    // show live draft text while still speaking
};

// main thread -> worker
export type ToWorker =
  | { type: "load"; model: string; device: DeviceMode }
  | { type: "config"; settings: Settings }
  | { type: "start" }
  | { type: "stop" }
  | { type: "audio"; samples: Float32Array };

// worker -> main thread
export type FromWorker =
  | { type: "progress"; percent: number; file: string }
  | { type: "ready"; model: string; device: "webgpu" | "wasm"; multilingual: boolean; vad: "silero" | "energy"; loadMs: number }
  | { type: "error"; message: string }
  | { type: "vad"; prob: number; speaking: boolean }
  | { type: "speech-start"; id: number }
  | { type: "draft"; id: number; text: string; lang: Lang }
  | { type: "final"; id: number; text: string; lang: Lang; audioMs: number; latencyMs: number; decodeMs: number }
  | { type: "busy"; busy: boolean }
  | { type: "notice"; message: string };
