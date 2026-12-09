import { BookOpen, Eye, Hand, Headphones, type LucideIcon } from "lucide-react";

export const APP_NAME = "Fourfold"; // placeholder name: change here only

export type ModeId = "watch" | "listen" | "read" | "do";

export const MODES: { id: ModeId; label: string; icon: LucideIcon; hint: string }[] = [
  { id: "watch", label: "Watch", icon: Eye, hint: "Diagrams that show how it works" },
  { id: "listen", label: "Listen", icon: Headphones, hint: "Narration for when your eyes are busy" },
  { id: "read", label: "Read", icon: BookOpen, hint: "Notes and key terms to keep" },
  { id: "do", label: "Do", icon: Hand, hint: "Try it, tweak it, break it" },
];

// Literal class names so Tailwind can see them at build time.
export const STYLE: Record<ModeId, { fill: string; ink: string }> = {
  watch: { fill: "bg-watch", ink: "text-watch-ink" },
  listen: { fill: "bg-listen", ink: "text-listen-ink" },
  read: { fill: "bg-read", ink: "text-read-ink" },
  do: { fill: "bg-do", ink: "text-do-ink" },
};