import { FORMAT, FORMAT_IDS, indexTotal, type VarkIndex } from "@/lib/vark";
import { cn } from "@/lib/utils";

/** The VARK index as one bar: four segments that always add up to 100%. */
export default function VarkBar({ index, measured, className }: { index: VarkIndex; measured?: Record<string, boolean>; className?: string }) {
  const label = `VARK index, ${FORMAT_IDS.map((f) => `${FORMAT[f].label} ${index[f]} percent`).join(", ")}. Total ${indexTotal(index)} percent.`;
  return (
    <div className={className}>
      <div role="img" aria-label={label} className="flex h-4 w-full overflow-hidden rounded-full bg-lab-tint">
        {FORMAT_IDS.map((f) => (
          <span key={f} className={cn("h-full transition-[width] duration-500 first:rounded-l-full last:rounded-r-full", FORMAT[f].fill, "border-r-2 border-white last:border-r-0")} style={{ width: `${index[f]}%` }} />
        ))}
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4" aria-hidden>
        {FORMAT_IDS.map((f) => {
          const Icon = FORMAT[f].icon;
          return (
            <li key={f} className="flex items-center gap-2">
              <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full", FORMAT[f].soft)}><Icon className={cn("size-4", FORMAT[f].ink)} /></span>
              <span className="min-w-0 leading-tight">
                <span className="block text-lg font-semibold tabular-nums">{index[f]}%</span>
                <span className="block truncate text-xs text-lab-muted">{FORMAT[f].label}{measured && (measured[f] ? "" : " · est.")}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
