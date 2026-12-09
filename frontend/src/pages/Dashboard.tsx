import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Brain, Clock3, Play, RotateCcw } from "lucide-react";
import { useAuth } from "@/store/auth";
import { MODES, STYLE } from "@/lib/modes";
import { SKILLS } from "@/data/sample";

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

const LESSONS = [
  { title: "Voltage, resistance and current", subtitle: "Electronics basics", type: "VIDEO + INTERACTIVE", progress: 68, href: "/chat?skill=Electronics", accent: "bg-watch" },
  { title: "Ordering at a cafe", subtitle: "Spanish for travel", type: "AUDIO + NOTES", progress: 42, href: "/chat?skill=Spanish", accent: "bg-listen" },
  { title: "Your first chord change", subtitle: "Guitar chords", type: "READ + PRACTICE", progress: 24, href: "/chat?skill=Guitar", accent: "bg-read" },
];

export default function Dashboard() {
  const user = useAuth((state) => state.user);
  const visual = user?.vark?.visual;

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-sm font-semibold text-lab-blue">{greeting()},</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight md:text-4xl">{user?.name}</h1>
          <p className="mt-2 text-lab-muted">Ready for your next lesson?</p>
        </div>
        <div className="flex items-center gap-3 rounded-full border border-lab-tint bg-white px-4 py-2">
          <span className="size-2.5 rounded-full bg-do" aria-hidden /><span className="text-sm font-medium">Learning streak: 4 days</span>
        </div>
      </header>

      {!visual && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-lab-sun bg-white p-5">
          <div className="flex items-start gap-3">
            <Brain className="mt-0.5 size-6 shrink-0 text-lab-blue" aria-hidden />
            <div>
              <p className="font-semibold">Take the 5-minute visual memory test</p>
              <p className="text-sm text-lab-muted">See how well picture sequences stick for you. It shapes how lessons are paced.</p>
            </div>
          </div>
          <Link to="/test/visual" className="inline-flex h-11 items-center rounded-full bg-lab-sun px-5 text-sm font-semibold text-lab-deep hover:brightness-95">Start the test</Link>
        </section>
      )}

      <section className="grid gap-5 lg:grid-cols-[1fr_22rem]">
        <div className="overflow-hidden rounded-2xl bg-lab-blue text-white">
          <div className="grid items-center md:grid-cols-[1fr_14rem]">
            <div className="p-6 md:p-8">
              <p className="text-sm font-semibold text-lab-sun">CONTINUE LEARNING</p>
              <h2 className="mt-2 text-2xl font-semibold md:text-3xl">Voltage, resistance and current</h2>
              <p className="mt-2 max-w-lg text-white/80">Lesson 4 of Electronics basics. Pick up across the format that suits you now.</p>
              <Link to="/chat?skill=Electronics" className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-lab-sun px-5 text-sm font-semibold text-lab-deep">
                <Play className="size-4" fill="currentColor" aria-hidden /> Continue lesson
              </Link>
            </div>
            <div className="hidden h-full min-h-52 items-end justify-center bg-lab-deep/20 px-6 py-8 md:flex">
              <div className="w-full space-y-3">
                {[58, 38, 72, 48, 82].map((height, index) => (
                  <div key={index} className="h-2 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-lab-sun" style={{ width: `${height}%` }} /></div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <aside className="rounded-2xl border border-lab-tint bg-white p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-lab-muted">YOUR LEARNING PROFILE</p>
              <p className="mt-1 text-lg font-semibold">{visual ? `Visual memory ${visual.score}%` : "Not tested yet"}</p>
            </div>
            <Link to="/test/visual" aria-label={visual ? "Retake the visual test" : "Take the visual test"}
              className="inline-flex size-9 items-center justify-center rounded-full border border-lab-tint text-lab-muted hover:text-lab-deep">
              <RotateCcw className="size-4" aria-hidden />
            </Link>
          </div>
          <div className="mt-5 space-y-4">
            {MODES.map(({ id, label, icon: Icon }) => {
              const value = id === "watch" ? visual?.score : undefined;
              return (
                <div key={id}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 font-medium"><Icon className={`size-4 ${STYLE[id].ink}`} aria-hidden /> {label}</span>
                    <span className="tabular-nums text-lab-muted">{id !== "watch" ? "Test coming soon" : value === undefined ? "Not taken" : `${value}%`}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-lab-tint"><div className={`h-full rounded-full ${STYLE[id].fill}`} style={{ width: `${value ?? 0}%` }} /></div>
                </div>
              );
            })}
          </div>
          <p className="mt-5 text-xs leading-relaxed text-lab-muted">A snapshot of how well you recalled picture sequences today. It is not a fixed learning style.</p>
        </aside>
      </section>

      <section aria-labelledby="lessons-heading">
        <div className="flex items-end justify-between gap-4">
          <div><p className="text-sm font-semibold text-lab-blue">TODAY'S LESSONS</p><h2 id="lessons-heading" className="mt-1 text-2xl font-semibold">Your learning feed</h2></div>
          <Link to="/chat" className="text-sm font-medium underline underline-offset-4">Ask for another lesson</Link>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {LESSONS.map((lesson) => (
            <Link key={lesson.title} to={lesson.href} className="group overflow-hidden rounded-2xl border border-lab-tint bg-white">
              <div className={`h-28 ${lesson.accent} p-5 text-white`}><span className="text-xs font-semibold">{lesson.type}</span></div>
              <div className="p-5">
                <h3 className="font-semibold">{lesson.title}</h3><p className="mt-1 text-sm text-lab-muted">{lesson.subtitle}</p>
                <div className="mt-4 flex items-center justify-between text-xs text-lab-muted">
                  <span className="flex items-center gap-1.5"><Clock3 className="size-3.5" aria-hidden /> 12 min</span><span>{lesson.progress}% complete</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="courses-heading">
        <p className="text-sm font-semibold text-lab-blue">COURSES</p><h2 id="courses-heading" className="mt-1 text-2xl font-semibold">Continue your skills</h2>
        <div className="mt-5 grid gap-px overflow-hidden rounded-2xl border border-lab-tint bg-lab-tint sm:grid-cols-2">
          {SKILLS.map((skill) => (
            <Link key={skill.id} to={`/chat?skill=${encodeURIComponent(skill.name)}`} className="flex items-center gap-4 bg-white p-5 hover:bg-lab-sky">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-lab-tint text-lab-blue"><BookOpen className="size-5" aria-hidden /></span>
              <span className="min-w-0 flex-1"><span className="block font-semibold">{skill.name}</span><span className="mt-1 block text-sm text-lab-muted">{skill.lessons} lessons</span></span>
              <ArrowRight className="size-4 shrink-0 text-lab-muted" aria-hidden />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}