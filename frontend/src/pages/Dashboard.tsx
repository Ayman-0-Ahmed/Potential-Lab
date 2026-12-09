import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Clock3, Play, RotateCcw, Sparkles } from "lucide-react";
import { useAuth } from "@/store/auth";
import { MODES, STYLE, type ModeId } from "@/lib/modes";
import { SKILLS } from "@/data/sample";

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

const QUESTIONS: { prompt: string; options: { label: string; detail: string; mode: ModeId }[] }[] = [
  { prompt: "When learning something unfamiliar, what helps you start?", options: [
    { label: "A diagram", detail: "I can see the parts and their connections.", mode: "watch" },
    { label: "A spoken explanation", detail: "I follow a clear voice through the idea.", mode: "listen" },
    { label: "Written notes", detail: "I prefer a clear sequence I can scan.", mode: "read" },
    { label: "Trying it", detail: "I learn fastest by moving and adjusting.", mode: "do" },
  ]},
  { prompt: "You have 20 minutes to understand a new tool. You choose:", options: [
    { label: "A short product demo", detail: "Show me what the controls do.", mode: "watch" },
    { label: "A podcast-style overview", detail: "Talk me through it naturally.", mode: "listen" },
    { label: "A step-by-step guide", detail: "Give me written instructions.", mode: "read" },
    { label: "A hands-on sandbox", detail: "Let me discover it by using it.", mode: "do" },
  ]},
  { prompt: "Which reminder is easiest to use later?", options: [
    { label: "A labelled visual map", detail: "I remember shapes and positions.", mode: "watch" },
    { label: "A key phrase", detail: "I remember how it sounded.", mode: "listen" },
    { label: "A summary card", detail: "I remember points in written form.", mode: "read" },
    { label: "A repeated action", detail: "I remember what I did.", mode: "do" },
  ]},
  { prompt: "When instructions become confusing, you usually:", options: [
    { label: "Look for a picture", detail: "I need to see the relationship.", mode: "watch" },
    { label: "Ask someone to explain", detail: "I need to hear it another way.", mode: "listen" },
    { label: "Re-read the text", detail: "I need to inspect the wording.", mode: "read" },
    { label: "Test the next step", detail: "I need a result to react to.", mode: "do" },
  ]},
  { prompt: "A good lesson for you feels:", options: [
    { label: "Animated and visual", detail: "Ideas move across the screen.", mode: "watch" },
    { label: "Conversational", detail: "It sounds like a guided discussion.", mode: "listen" },
    { label: "Concise and structured", detail: "Key points are easy to review.", mode: "read" },
    { label: "Active and practical", detail: "Every idea has something to try.", mode: "do" },
  ]},
  { prompt: "How do you prefer to practise a new skill?", options: [
    { label: "Watch examples", detail: "Observe a few different approaches.", mode: "watch" },
    { label: "Explain it aloud", detail: "Teach the idea back to myself.", mode: "listen" },
    { label: "Write a checklist", detail: "Turn the process into clear steps.", mode: "read" },
    { label: "Repeat the task", detail: "Improve through direct practice.", mode: "do" },
  ]},
  { prompt: "What makes a topic memorable?", options: [
    { label: "A vivid example", detail: "The image stays in my mind.", mode: "watch" },
    { label: "A strong explanation", detail: "The wording or tone stands out.", mode: "listen" },
    { label: "A useful reference", detail: "I can return to the exact notes.", mode: "read" },
    { label: "A successful attempt", detail: "Doing it gives me the memory.", mode: "do" },
  ]},
  { prompt: "On your ideal learning day, you would:", options: [
    { label: "Explore diagrams", detail: "Follow ideas visually.", mode: "watch" },
    { label: "Listen and discuss", detail: "Learn through explanation.", mode: "listen" },
    { label: "Read and annotate", detail: "Build a personal set of notes.", mode: "read" },
    { label: "Build and test", detail: "Turn understanding into action.", mode: "do" },
  ]},
];

const LESSONS = [
  { title: "Voltage, resistance and current", subtitle: "Electronics basics", type: "VIDEO + INTERACTIVE", progress: 68, href: "/chat?skill=Electronics", accent: "bg-watch" },
  { title: "Ordering at a cafe", subtitle: "Spanish for travel", type: "AUDIO + NOTES", progress: 42, href: "/chat?skill=Spanish", accent: "bg-listen" },
  { title: "Your first chord change", subtitle: "Guitar chords", type: "READ + PRACTICE", progress: 24, href: "/chat?skill=Guitar", accent: "bg-read" },
];

export default function Dashboard() {
  const user = useAuth((state) => state.user);
  const saveVarkProfile = useAuth((state) => state.saveVarkProfile);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<(ModeId | null)[]>(Array(QUESTIONS.length).fill(null));
  const [retake, setRetake] = useState(false);

  const profile = user?.varkProfile;
  const showTest = !profile || retake;
  const answer = answers[questionIndex];

  function choose(mode: ModeId) {
    setAnswers((current) => current.map((item, index) => index === questionIndex ? mode : item));
  }

  async function finishTest() {
    const scores: Record<ModeId, number> = { watch: 0, listen: 0, read: 0, do: 0 };
    answers.forEach((mode) => { if (mode) scores[mode] += 1; });
    const total = answers.filter(Boolean).length || 1;
    const mix = {
      watch: Math.round((scores.watch / total) * 100),
      listen: Math.round((scores.listen / total) * 100),
      read: Math.round((scores.read / total) * 100),
      do: Math.round((scores.do / total) * 100),
    };
    await saveVarkProfile({ scores, mix, completedAt: Date.now() });
    setRetake(false);
  }

  if (showTest) {
    const question = QUESTIONS[questionIndex];
    return (
      <section className="mx-auto max-w-3xl">
        <div className="mb-8">
          <p className="text-sm font-semibold text-lab-blue">YOUR VARK LEARNING MIX</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">Find how you learn best</h1>
          <p className="mt-2 max-w-2xl text-lab-muted">
            There is no best format by itself. Choose the answers that feel natural; your mix can include several methods.
          </p>
        </div>
        <div className="rounded-2xl border border-lab-tint bg-white p-5 md:p-7">
          <div className="mb-6 flex items-center justify-between gap-4">
            <p className="text-sm font-medium text-lab-muted">Question {questionIndex + 1} of {QUESTIONS.length}</p>
            <p className="text-sm tabular-nums text-lab-muted">{Math.round(((questionIndex + 1) / QUESTIONS.length) * 100)}%</p>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-lab-tint">
            <div className="h-full rounded-full bg-lab-blue transition-all" style={{ width: `${((questionIndex + 1) / QUESTIONS.length) * 100}%` }} />
          </div>
          <h2 className="mt-7 text-xl font-semibold md:text-2xl">{question.prompt}</h2>
          <div className="mt-5 grid gap-3">
            {question.options.map((option) => (
              <button key={option.label} type="button" aria-pressed={answer === option.mode}
                onClick={() => choose(option.mode)}
                className={`rounded-xl border-2 p-4 text-left transition-colors ${answer === option.mode ? "border-lab-blue bg-lab-sky" : "border-lab-tint bg-white hover:border-lab-mid"}`}>
                <span className="block font-semibold">{option.label}</span>
                <span className="mt-1 block text-sm text-lab-muted">{option.detail}</span>
              </button>
            ))}
          </div>
          <div className="mt-6 flex items-center justify-between">
            <button type="button" disabled={questionIndex === 0} onClick={() => setQuestionIndex((index) => index - 1)}
              className="text-sm font-medium text-lab-muted underline underline-offset-4 disabled:opacity-40">Previous</button>
            {questionIndex < QUESTIONS.length - 1 ? (
              <button type="button" disabled={!answer} onClick={() => setQuestionIndex((index) => index + 1)}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-lab-sun px-5 text-sm font-semibold text-lab-deep disabled:opacity-50">
                Next <ArrowRight className="size-4" aria-hidden />
              </button>
            ) : (
              <button type="button" disabled={!answer} onClick={finishTest}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-lab-sun px-5 text-sm font-semibold text-lab-deep disabled:opacity-50">
                Build my mix <Sparkles className="size-4" aria-hidden />
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  const strongest = [...MODES].sort((a, b) => profile.mix[b.id] - profile.mix[a.id])[0];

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
            <div><p className="text-sm font-semibold text-lab-muted">YOUR LEARNING MIX</p><p className="mt-1 text-lg font-semibold">{strongest.label}-led</p></div>
            <button type="button" onClick={() => { setAnswers(Array(QUESTIONS.length).fill(null)); setQuestionIndex(0); setRetake(true); }}
              className="inline-flex size-9 items-center justify-center rounded-full border border-lab-tint text-lab-muted hover:text-lab-deep" aria-label="Retake VARK test">
              <RotateCcw className="size-4" aria-hidden />
            </button>
          </div>
          <div className="mt-5 space-y-4">
            {MODES.map(({ id, label, icon: Icon }) => (
              <div key={id}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium"><Icon className={`size-4 ${STYLE[id].ink}`} aria-hidden /> {label}</span>
                  <span className="tabular-nums text-lab-muted">{profile.mix[id]}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-lab-tint"><div className={`h-full rounded-full ${STYLE[id].fill}`} style={{ width: `${profile.mix[id]}%` }} /></div>
              </div>
            ))}
          </div>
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