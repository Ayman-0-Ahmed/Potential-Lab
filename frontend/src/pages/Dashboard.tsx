import { Link } from "react-router-dom";
import { useAuth } from "@/store/auth";
import LessonStage from "@/components/LessonStage";
import { StrandBars } from "@/components/Strands";
import { MODES, STYLE } from "@/lib/modes";
import { NEW_SKILLS, SKILLS, WEEK_MINUTES } from "@/data/sample";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function Dashboard() {
  const user = useAuth((s) => s.user);
  const total = MODES.reduce((n, m) => n + WEEK_MINUTES[m.id], 0);
  const least = [...MODES].sort((a, b) => WEEK_MINUTES[a.id] - WEEK_MINUTES[b.id])[0];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{greeting()}, {user?.name}</h1>
        <p className="mt-1 text-muted-foreground">Pick up where you left off.</p>
      </div>

      <LessonStage />

      <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
        <section aria-labelledby="skills-h">
          <h2 id="skills-h" className="text-xl font-semibold">Your skills</h2>
          <p className="mt-1 text-sm text-muted-foreground">Each bar counts lessons you've finished in that format.</p>
          <ul className="mt-4 divide-y border-y">
            {SKILLS.map((s) => (
              <li key={s.id} className="grid gap-3 py-4 sm:grid-cols-[1fr_17rem] sm:items-center">
                <div>
                  <div className="font-display text-lg font-medium">{s.name}</div>
                  <div className="text-sm text-muted-foreground">{s.lessons} lessons</div>
                </div>
                <StrandBars done={s.done} total={s.lessons} />
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-10">
          <section aria-labelledby="week-h">
            <h2 id="week-h" className="text-xl font-semibold">This week</h2>
            <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-border" role="img"
                 aria-label={MODES.map((m) => `${m.label} ${WEEK_MINUTES[m.id]} minutes`).join(", ")}>
              {MODES.map((m) => (
                <div key={m.id} className={STYLE[m.id].fill} style={{ width: `${(WEEK_MINUTES[m.id] / total) * 100}%` }} />
              ))}
            </div>
            <ul className="mt-3 grid grid-cols-2 gap-y-1 text-sm">
              {MODES.map(({ id, label, icon: Icon }) => (
                <li key={id} className="flex items-center gap-1.5">
                  <Icon className={`size-3.5 ${STYLE[id].ink}`} aria-hidden /> {label}
                  <span className="tabular-nums text-muted-foreground">{WEEK_MINUTES[id]} min</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm">
              Least used: {least.label}, {WEEK_MINUTES[least.id]} min. One short {least.label} step would balance the week.
            </p>
          </section>

          <section aria-labelledby="new-h">
            <h2 id="new-h" className="text-xl font-semibold">Start something new</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {NEW_SKILLS.map((s) => (
                <Link key={s} to={`/chat?skill=${encodeURIComponent(s)}`}
                      className="rounded-full border bg-card px-3 py-1.5 text-sm hover:bg-secondary">
                  {s}
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">Sample data for the demo. Progress isn't saved yet.</p>
    </div>
  );
}