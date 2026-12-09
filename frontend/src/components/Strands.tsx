import { MODES, STYLE, type ModeId } from "@/lib/modes";

export function StrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden>
      <rect x="2" y="2" width="24" height="4" rx="2" fill="var(--watch)" />
      <rect x="2" y="9" width="17" height="4" rx="2" fill="var(--listen)" />
      <rect x="2" y="16" width="21" height="4" rx="2" fill="var(--read)" />
      <rect x="2" y="23" width="12" height="4" rx="2" fill="var(--do)" />
    </svg>
  );
}

export function StrandBars({ done, total }: { done: Record<ModeId, number>; total: number }) {
  return (
    <div className="space-y-1.5">
      {MODES.map(({ id, label, icon: Icon }) => (
        <div key={id} className="flex items-center gap-2">
          <Icon className={`size-3.5 shrink-0 ${STYLE[id].ink}`} aria-hidden />
          <div
            role="img"
            aria-label={`${label}: ${done[id]} of ${total} lessons`}
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-border"
          >
            <div className={`h-full rounded-full ${STYLE[id].fill}`} style={{ width: `${(done[id] / total) * 100}%` }} />
          </div>
          <span className="w-9 text-right text-xs tabular-nums text-muted-foreground">{done[id]}/{total}</span>
        </div>
      ))}
    </div>
  );
}