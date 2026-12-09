import { TEST_ICONS } from "@/data/testIcons";

export default function TestIconArt({ id, className }: { id: string; className?: string }) {
  const icon = TEST_ICONS.find((i) => i.id === id);
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      {icon?.art}
    </svg>
  );
}
