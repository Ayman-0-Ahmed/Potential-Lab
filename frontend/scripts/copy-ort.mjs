// Copies the ONNX Runtime WASM files into public/ort so speech recognition never needs a CDN.
// Runs automatically before `npm run dev` and `npm run build`.
import { cpSync, existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "node_modules", "onnxruntime-web", "dist");
const dest = join(root, "public", "ort");
const files = [
  "ort-wasm-simd-threaded.asyncify.mjs", "ort-wasm-simd-threaded.asyncify.wasm", // WebGPU + WASM
  "ort-wasm-simd-threaded.mjs", "ort-wasm-simd-threaded.wasm",                   // WASM only (smaller)
];

if (!existsSync(src)) { console.warn("[copy-ort] onnxruntime-web not installed yet, skipping."); process.exit(0); }
mkdirSync(dest, { recursive: true });
for (const f of files) {
  if (existsSync(join(src, f))) cpSync(join(src, f), join(dest, f));
  else console.warn(`[copy-ort] missing ${f}`);
}
console.log(`[copy-ort] copied ONNX Runtime files to public/ort`);
