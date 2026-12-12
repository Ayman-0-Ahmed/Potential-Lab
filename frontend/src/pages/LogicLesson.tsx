import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Brain, Check, ChevronDown, Clock, Flag, Info } from "lucide-react";
import { useAuth } from "@/store/auth";
import { useLessonProgress, useLessons } from "@/store/lessons";
import { CHAPTERS, LESSON, type Chapter } from "@/data/logicLesson";
import {
  DEPTH_LABEL, FORMAT, FORMAT_IDS, PRESETS, computeVarkIndex, describePlan, estimateMinutes, planLesson,
  type FormatId, type FormatPlan,
} from "@/lib/vark";
import VarkBar from "@/components/VarkBar";
import { Mastery } from "@/components/logic/Mastery";
import { AuralPanel, DoPanel, ReadPanel, VisualPanel } from "@/components/logic/GatePanels";
import { CircuitAural, CircuitDo, CircuitRead, CircuitVisual } from "@/components/logic/CircuitPanels";
import { BTN_OUTLINE, BTN_SUN } from "@/components/logic/ui";
import { stopAudio } from "@/lib/audio";
import { cn } from "@/lib/utils";

// Demo helper, same switch as the tests: lets you preview the lesson as any VARK index.
// Set to false for a real release.
const DEBUG = true;

const MASTERY = "mastery";
const STEPS = [...CHAPTERS.map((c) => ({ id: c.id, title: c.title })), { id: MASTERY, title: "Mastery check" }];

const BLURB: Record<FormatId, string> = {
  visual: "Animated gates, truth tables and timing diagrams",
  aural: "Narration, beeps for 1 and 0, and listening drills",
  read: "Notes, laws and writing exercises",
  kinesthetic: "Switches to flip and challenges to solve",
};

function panelFor(ch: Chapter, f: FormatId, plan: FormatPlan) {
  const p = { depth: plan.depth };
  if (ch.kind === "gate") {
    return f === "visual" ? <VisualPanel ch={ch} {...p} /> : f === "aural" ? <AuralPanel ch={ch} {...p} />
      : f === "read" ? <ReadPanel ch={ch} {...p} /> : <DoPanel ch={ch} {...p} />;
  }
  return f === "visual" ? <CircuitVisual ch={ch} {...p} /> : f === "aural" ? <CircuitAural ch={ch} {...p} />
    : f === "read" ? <CircuitRead ch={ch} {...p} /> : <CircuitDo ch={ch} {...p} />;
}

/* ---------- one format, as an expandable card ---------- */

function FormatCard({ ch, plan }: { ch: Chapter; plan: FormatPlan }) {
  const [open, setOpen] = useState(plan.open);
  const f = FORMAT[plan.id];
  const Icon = f.icon;
  const id = `fmt-${ch.id}-${plan.id}`;
  return (
    <section className="overflow-hidden rounded-3xl bg-white ring-1 ring-lab-tint" aria-labelledby={`${id}-h`}>
      <h3 id={`${id}-h`}>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => { stopAudio(); setOpen(!open); }}
                className="flex w-full items-center gap-4 p-4 text-left hover:bg-lab-sky/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lab-blue sm:p-5">
          <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full", f.soft)}><Icon className={cn("size-6", f.ink)} aria-hidden /></span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-lg font-semibold">{f.label}: {f.verb}</span>
              {plan.rank === 0 && <span className="rounded-full bg-lab-blue px-2.5 py-0.5 text-xs font-semibold text-white">Start here</span>}
              <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", f.soft, f.ink)}>{DEPTH_LABEL[plan.depth]}</span>
            </span>
            <span className="block text-sm text-lab-muted">{BLURB[plan.id]}</span>
          </span>
          <span className="shrink-0 text-sm font-semibold tabular-nums text-lab-muted">{plan.percent}%</span>
          <ChevronDown className={cn("size-5 shrink-0 text-lab-muted transition-transform", open && "rotate-180")} aria-hidden />
        </button>
      </h3>
      {open && <div id={id} className="border-t border-lab-tint p-5 md:p-7">{panelFor(ch, plan.id, plan)}</div>}
    </section>
  );
}

/* ---------- the page ---------- */

export default function LogicLesson() {
  const user = useAuth((s) => s.user);
  const [params, setParams] = useSearchParams();
  const progress = useLessonProgress(user?.id, LESSON.id);
  const { setChapterDone, setMastery } = useLessons();

  const info = useMemo(() => computeVarkIndex(user?.vark), [user?.vark]);
  const [previewId, setPreviewId] = useState("me");
  const preset = PRESETS.find((p) => p.id === previewId);
  const index = preset ? preset.index : info.index;
  const plan = useMemo(() => planLesson(index), [index]);
  const minutes = estimateMinutes(plan, CHAPTERS.length);
  const planKey = FORMAT_IDS.map((f) => index[f]).join("-");

  const stepId = STEPS.some((s) => s.id === params.get("c")) ? params.get("c")! : STEPS[0].id;
  const at = STEPS.findIndex((s) => s.id === stepId);
  const chapter = CHAPTERS.find((c) => c.id === stepId);
  const go = (id: string) => { stopAudio(); setParams({ c: id }, { replace: false }); };

  const headingRef = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } headingRef.current?.focus(); window.scrollTo({ top: 0 }); }, [stepId]);

  const doneCount = progress.done.length;
  const uid = user?.id ?? "";
  const missing = !info.measured.visual || !info.measured.aural || !info.measured.read;

  return (
    <div className="space-y-8">
      <div>
        <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-medium text-lab-muted underline-offset-4 hover:text-lab-deep hover:underline"><ArrowLeft className="size-4" aria-hidden /> Back to today</Link>
        <p className="mt-5 text-sm font-semibold text-lab-blue">LESSON 1 · {LESSON.skill.toUpperCase()}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight md:text-4xl">{LESSON.title}</h1>
        <p className="mt-2 max-w-prose text-lg text-lab-muted">{LESSON.subtitle}</p>
      </div>

      {/* ----- the plan: how the lesson adapts to the index ----- */}
      <section aria-labelledby="plan-h" className="rounded-3xl bg-white p-6 ring-1 ring-lab-tint md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="plan-h" className="text-xl font-semibold">Your lesson plan</h2>
            <p className="mt-1 max-w-xl text-sm text-lab-muted">Built from your VARK index. The four numbers always add up to 100%.</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-lab-sky px-3 py-1.5 text-sm font-medium"><Clock className="size-4" aria-hidden /> About {minutes} min</span>
        </div>

        <VarkBar index={index} measured={preset ? undefined : info.measured} className="mt-6" />

        <p className="mt-5 max-w-prose">{describePlan(plan)}</p>
        <ol className="mt-4 flex flex-wrap gap-2" aria-label="Order of formats in each chapter">
          {plan.map((p) => { const Icon = FORMAT[p.id].icon; return (
            <li key={p.id} className={cn("flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold", FORMAT[p.id].soft, FORMAT[p.id].ink)}>
              <span className="tabular-nums">{p.rank + 1}.</span><Icon className="size-4" aria-hidden /> {FORMAT[p.id].verb}<span className="font-normal opacity-80">· {DEPTH_LABEL[p.depth]}</span>
            </li>); })}
        </ol>

        {!preset && !info.personal && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-lab-sun bg-lab-sky/60 p-4">
            <p className="flex max-w-xl items-start gap-2 text-sm"><Info className="mt-0.5 size-4 shrink-0 text-lab-blue" aria-hidden />
              {info.testsTaken === 0 ? "You have not taken a test yet, so every format gets an equal share." : "One test is not enough to compare formats yet, so every format still gets an equal share."} Take the tests to personalise this lesson.</p>
            <div className="flex flex-wrap gap-2">
              {!info.measured.visual && <Link to="/test/visual" className={BTN_SUN}><Brain className="size-4" aria-hidden /> Visual test</Link>}
              {!info.measured.aural && <Link to="/test/aural" className={BTN_SUN}><Brain className="size-4" aria-hidden /> Auditory test</Link>}
              {!info.measured.read && <Link to="/test/read" className={BTN_SUN}><Brain className="size-4" aria-hidden /> Reading test</Link>}
            </div>
          </div>
        )}
        {!preset && info.personal && (
          <p className="mt-4 max-w-prose text-xs text-lab-muted">Based on your {info.testsTaken} tests. {info.measured.read && info.measured.aural && info.measured.visual ? "The kinesthetic test is not built yet, so kinesthetic is set to your average until it is." : "Formats you have not tested are set to your average."}{missing ? " Take the remaining tests to sharpen this." : ""}</p>
        )}

        {DEBUG && (
          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-lab-tint pt-4 text-sm">
            <label htmlFor="preview" className="font-semibold">Preview as</label>
            <select id="preview" value={previewId} onChange={(e) => setPreviewId(e.target.value)}
                    className="h-10 rounded-xl border-2 border-lab-tint bg-white px-3 outline-none focus-visible:border-lab-blue">
              <option value="me">My profile</option>
              {PRESETS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>
            <span className="text-lab-muted">Debug only: shows how the lesson changes for other indexes.</span>
          </div>
        )}
      </section>

      <div className="grid gap-8 lg:grid-cols-[15rem_1fr]">
        {/* ----- outline ----- */}
        <nav aria-label="Lesson steps" className="h-fit rounded-3xl bg-white p-4 ring-1 ring-lab-tint lg:sticky lg:top-6">
          <p className="px-2 pb-1 text-sm font-semibold">{doneCount} of {STEPS.length} done</p>
          <div className="mx-2 mb-3 h-1.5 overflow-hidden rounded-full bg-lab-tint"><div className="h-full rounded-full bg-lab-blue transition-[width]" style={{ width: `${(doneCount / STEPS.length) * 100}%` }} /></div>
          <ol className="space-y-0.5">
            {STEPS.map((s, k) => {
              const here = s.id === stepId, done = progress.done.includes(s.id);
              return (
                <li key={s.id}>
                  <button type="button" onClick={() => go(s.id)} aria-current={here ? "step" : undefined}
                          className={cn("flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm", here ? "bg-lab-blue font-semibold text-white" : "hover:bg-lab-sky")}>
                    <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold", here ? "bg-lab-sun text-lab-deep" : done ? "bg-lab-blue text-white" : "bg-lab-tint text-lab-muted")}>
                      {done ? <Check className="size-3.5" aria-label="done" /> : s.id === MASTERY ? <Flag className="size-3" aria-hidden /> : k + 1}
                    </span>
                    {s.title}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* ----- chapter ----- */}
        <div className="min-w-0 space-y-5">
          {chapter ? (
            <>
              <header>
                <p className="text-sm font-semibold text-lab-muted">Chapter {at + 1} of {CHAPTERS.length}</p>
                <h2 ref={headingRef} tabIndex={-1} className="mt-1 text-2xl font-semibold tracking-tight outline-none md:text-3xl">{chapter.title}</h2>
                <p className="mt-2 max-w-prose text-lg text-lab-muted">{chapter.tagline}</p>
              </header>
              <div key={`${chapter.id}-${planKey}`} className="space-y-4">
                {plan.map((p) => <FormatCard key={p.id} ch={chapter} plan={p} />)}
              </div>
            </>
          ) : (
            <>
              <header>
                <p className="text-sm font-semibold text-lab-muted">Final step</p>
                <h2 ref={headingRef} tabIndex={-1} className="mt-1 text-2xl font-semibold tracking-tight outline-none md:text-3xl">Mastery check</h2>
                <p className="mt-2 max-w-prose text-lg text-lab-muted">Eight questions across all four formats. The mix follows your index, and the strongest format comes first.</p>
              </header>
              <div className="rounded-3xl bg-white p-6 ring-1 ring-lab-tint md:p-8">
                <Mastery key={planKey} index={index} previous={progress.mastery}
                         onFinish={(r) => { if (user) { setMastery(uid, LESSON.id, r.correct, r.total); setChapterDone(uid, LESSON.id, MASTERY, true); } }} />
              </div>
            </>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button type="button" className={BTN_OUTLINE} disabled={at === 0} onClick={() => go(STEPS[at - 1].id)}><ArrowLeft className="size-4" aria-hidden /> Previous</button>
            <div className="flex flex-wrap items-center gap-3">
              {chapter && (
                <button type="button" aria-pressed={progress.done.includes(chapter.id)} onClick={() => user && setChapterDone(uid, LESSON.id, chapter.id, !progress.done.includes(chapter.id))}
                        className={cn("inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-semibold", progress.done.includes(chapter.id) ? "border-do bg-do/15 text-do-ink" : "border-lab-tint bg-white hover:border-lab-blue")}>
                  <Check className="size-4" aria-hidden /> {progress.done.includes(chapter.id) ? "Chapter done" : "Mark chapter done"}
                </button>
              )}
              {at < STEPS.length - 1
                ? <button type="button" className={BTN_SUN} onClick={() => go(STEPS[at + 1].id)}>Next: {STEPS[at + 1].title} <ArrowRight className="size-4" aria-hidden /></button>
                : <Link to="/dashboard" className={BTN_SUN}>Back to today</Link>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
