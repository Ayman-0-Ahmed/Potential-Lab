import { cn } from "@/lib/utils";

export const prefersReducedMotion = () => {
  try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return false; }
};

export const BTN = "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lab-blue disabled:pointer-events-none disabled:opacity-50";
export const BTN_PRIMARY = cn(BTN, "bg-lab-blue text-white hover:bg-lab-deep");
export const BTN_SUN = cn(BTN, "bg-lab-sun text-lab-deep hover:brightness-95");
export const BTN_OUTLINE = cn(BTN, "border-2 border-lab-tint bg-white hover:border-lab-blue");
