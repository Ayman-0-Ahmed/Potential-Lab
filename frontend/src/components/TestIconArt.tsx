import { useId } from "react";
import { TEST_ICONS } from "@/data/testIcons";
import "./testIcons.css";

type Props = { id: string; className?: string; animated?: boolean };

/** Renders one test icon. `animated` turns on its looping animation (study screen, intro preview). */
export default function TestIconArt({ id, className, animated = false }: Props) {
  // Unique prefix so gradient ids don't collide when the same icon appears more than once.
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const icon = TEST_ICONS.find((i) => i.id === id);
  return (
    <svg viewBox="0 0 96 96" className={`${className ?? ""}${animated ? " ti-animate" : ""}`} aria-hidden>
      {icon?.art(uid)}
    </svg>
  );
}
