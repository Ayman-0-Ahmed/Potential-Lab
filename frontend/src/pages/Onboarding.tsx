import { useState } from "react";
import { Link } from "react-router-dom";
import { Calculator, ChefHat, Code, Cpu, Languages, Mic, Music, Palette, Check } from "lucide-react";
import { APP_NAME } from "@/lib/modes";
import {
  DoArt, HeroArt, LabMark, ListenArt, OfflineArt, ReadArt, SummitArt, WatchArt,
} from "@/components/illustrations";

const CTA =
  "inline-flex items-center justify-center rounded-full bg-lab-sun px-8 py-3.5 text-base font-semibold text-lab-deep hover:brightness-95";

const FORMATS = [
  { Art: WatchArt, name: "Watch", text: "See how it works. Animated diagrams show the idea moving, not just described." },
  { Art: ListenArt, name: "Listen", text: "Hear it explained. Narration plays on your device, so you can learn with your eyes busy." },
  { Art: ReadArt, name: "Read", text: "Skim the key points. Short notes and key terms you can keep and come back to." },
  { Art: DoArt, name: "Do", text: "Try it yourself. Drag, tweak and test until the idea clicks." },
];

const STEPS = [
  { t: "Pick a skill", d: "Start with electronics, a language or a coding topic, or ask the tutor for something new." },
  { t: "Take a lesson any way you like", d: "Begin with whichever format feels natural. Switch the moment it stops working." },
  { t: "Practise it", d: "Short exercises check what you took in, with feedback you can act on straight away." },
  { t: "See your balance", d: "Your dashboard shows which formats you lean on and nudges you to try the others." },
];

const SKILLS = [
  { Icon: Cpu, t: "Electronics" }, { Icon: Languages, t: "Languages" }, { Icon: Code, t: "Coding" },
  { Icon: Music, t: "Music" }, { Icon: Palette, t: "Design" }, { Icon: Mic, t: "Public speaking" },
  { Icon: Calculator, t: "Maths" }, { Icon: ChefHat, t: "Cooking" },
];

const AUDIENCE = [
  { t: "Students", d: "Turn a confusing chapter into something you can see, hear and try before the exam." },
  { t: "Makers and hobbyists", d: "Pick up a new tool or technique at the bench, with lessons that keep working offline." },
  { t: "Career switchers", d: "Build a new skill in short sessions that fit around work, one format at a time." },
];

const FAQ = [
  { q: "Do I need an internet connection?", a: "No. Lessons, narration and exercises run on your device. Extras like the AI tutor will use the cloud when you're online and fall back gracefully when you're not." },
  { q: "What are the four formats?", a: "Watch is an animated diagram, Listen is spoken narration, Read is short notes with key terms, and Do is a hands-on exercise. Every lesson has all four." },
  { q: "Which skills can I learn?", a: "This demo includes electronics basics. More skills are coming, and the tutor is meant to build a lesson on almost anything you ask for." },
  { q: "Is my data private?", a: "In this demo, your account and progress are stored on this device only. Nothing is shared unless you choose to." },
  { q: "Does it cost anything?", a: "This is a demo build, so there is nothing to pay for." },
];

function TryOne() {
  const [pick, setPick] = useState<string | null>(null);
  const options = ["9 V", "4.5 V", "3 V", "0 V"];
  const right = pick === "4.5 V";
  return (
    <div className="rounded-3xl bg-lab-sky p-6 md:p-8">
      <p className="text-lg font-medium">
        Two equal resistors share a 9 V battery in series. What is the voltage across just one of them?
      </p>
      <div role="group" aria-label="Answers" className="mt-5 grid grid-cols-2 gap-3">
        {options.map((o) => (
          <button key={o} type="button" aria-pressed={pick === o} onClick={() => setPick(o)}
                  className={`rounded-2xl border-2 px-4 py-3 text-lg font-semibold ${
                    pick === o
                      ? right ? "border-lab-blue bg-lab-blue text-white" : "border-lab-deep bg-white"
                      : "border-lab-tint bg-white hover:border-lab-mid"}`}>
            {o}
          </button>
        ))}
      </div>
      <p role="status" className="mt-5 min-h-16 text-base">
        {pick === null && "Pick an answer. You can try again as often as you like."}
        {pick !== null && !right && "Not quite. The same current flows through both, so equal resistors take equal shares. Try another."}
        {right && (
          <span className="flex items-start gap-2">
            <Check className="mt-1 size-5 shrink-0 text-lab-blue" aria-hidden />
            <span>Right. Equal resistors split the supply equally: 9 V ÷ 2 = 4.5 V. <Link to="/login" className="font-semibold underline underline-offset-4">Log in to see this lesson all four ways</Link>.</span>
          </span>
        )}
      </p>
    </div>
  );
}

export default function Onboarding() {
  return (
    <div className="min-h-screen bg-lab-sky font-lab text-lab-deep [&_:is(h1,h2,h3)]:font-lab">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link to="/" className="flex items-center gap-2.5">
          <LabMark className="size-8" />
          <span className="text-xl font-semibold">{APP_NAME}</span>
        </Link>
        <nav aria-label="Page sections" className="hidden gap-8 text-sm md:flex">
          <a href="#formats" className="hover:underline">Four ways</a>
          <a href="#how" className="hover:underline">How it works</a>
          <a href="#skills" className="hover:underline">Skills</a>
          <a href="#faq" className="hover:underline">Questions</a>
        </nav>
        <div className="flex items-center gap-4">
          <Link to="/login?mode=signup" className="hidden text-sm font-medium underline-offset-4 hover:underline sm:inline">Create account</Link>
          <Link to="/login" className="rounded-full bg-lab-sun px-5 py-2 text-sm font-semibold hover:brightness-95">Log in</Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 pb-16 pt-6 md:grid-cols-2 md:pb-24">
        <div className="space-y-6">
          <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight md:text-6xl">Learn any skill, your way.</h1>
          <p className="max-w-md text-lg leading-relaxed text-lab-muted">
            Every lesson comes as a diagram, a narration, a short read and something to try. Pick one, mix them, or use all four.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/login" className={CTA}>Log in</Link>
            <Link to="/login?mode=signup" className="text-base font-medium underline underline-offset-4">Create an account</Link>
          </div>
          <p className="text-sm text-lab-muted">Works without internet. Your lessons and progress stay on this device.</p>
        </div>
        <HeroArt className="mx-auto w-full max-w-lg" />
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 md:grid-cols-[1fr_1.1fr] md:py-20">
          <div className="space-y-4">
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Try one right now.</h2>
            <p className="max-w-md text-lg leading-relaxed text-lab-muted">
              Thirty seconds, no sign-up. This is the kind of question every lesson ends with, and the same idea is waiting for you as a diagram, audio, notes and a slider.
            </p>
          </div>
          <TryOne />
        </div>
      </section>

      <section id="formats" className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <h2 className="max-w-2xl text-3xl font-semibold tracking-tight md:text-4xl">One lesson, four ways to take it.</h2>
        <p className="mt-3 max-w-xl text-lg text-lab-muted">The formats stay in step, so switching never loses your place.</p>
        <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {FORMATS.map(({ Art, name, text }) => (
            <div key={name}>
              <Art className="size-28" />
              <h3 className="mt-4 text-xl font-semibold">{name}</h3>
              <p className="mt-2 leading-relaxed text-lab-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className="bg-lab-blue text-white">
        <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight md:text-4xl">From curious to capable in four steps.</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.t}>
                <span className="flex size-10 items-center justify-center rounded-full bg-lab-sun text-lg font-semibold text-lab-deep">{i + 1}</span>
                <h3 className="mt-4 text-xl font-semibold">{s.t}</h3>
                <p className="mt-2 leading-relaxed text-white/85">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="skills" className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <h2 className="max-w-2xl text-3xl font-semibold tracking-tight md:text-4xl">Start with something you want to be able to do.</h2>
        <div className="mt-10 flex flex-wrap gap-3">
          {SKILLS.map(({ Icon, t }) => (
            <Link key={t} to="/login" className="flex items-center gap-2 rounded-full border-2 border-lab-tint bg-white px-5 py-3 text-lg font-medium hover:border-lab-blue">
              <Icon className="size-5 text-lab-blue" aria-hidden /> {t}
            </Link>
          ))}
        </div>
        <p className="mt-5 text-lab-muted">The demo ships with electronics basics. Ask the tutor for anything else.</p>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24">
          <OfflineArt className="mx-auto w-full max-w-md" />
          <div>
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Keeps working when your connection doesn't.</h2>
            <dl className="mt-8 space-y-6">
              <div><dt className="text-lg font-semibold">Runs on your device</dt>
                <dd className="mt-1 leading-relaxed text-lab-muted">Lessons, narration and exercises load from this device, so a dropped signal never stops you mid-lesson.</dd></div>
              <div><dt className="text-lg font-semibold">Uses the cloud when it helps</dt>
                <dd className="mt-1 leading-relaxed text-lab-muted">With a good connection, heavier jobs like the tutor and note scanning can run online and finish faster.</dd></div>
              <div><dt className="text-lg font-semibold">Private by default</dt>
                <dd className="mt-1 leading-relaxed text-lab-muted">Your notes and progress stay on this device unless you choose to share them.</dd></div>
            </dl>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Made for people who learn by doing.</h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3 md:divide-x md:divide-lab-tint">
          {AUDIENCE.map((a) => (
            <div key={a.t} className="md:px-8 md:first:pl-0 md:last:pr-0">
              <h3 className="text-xl font-semibold">{a.t}</h3>
              <p className="mt-2 leading-relaxed text-lab-muted">{a.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-6xl px-6 pb-16 md:pb-24">
        <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Questions, answered.</h2>
        <div className="mt-8 max-w-3xl divide-y divide-lab-tint border-y border-lab-tint">
          {FAQ.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium">
                {f.q}
                <span aria-hidden className="text-2xl leading-none text-lab-blue group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 max-w-prose leading-relaxed text-lab-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="bg-lab-blue text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 md:grid-cols-2 md:py-20">
          <div className="space-y-6">
            <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">Start with one lesson.</h2>
            <p className="max-w-md text-lg text-white/85">Pick it up in whichever format suits you today. Switch tomorrow if it doesn't.</p>
            <div className="flex flex-wrap items-center gap-5">
              <Link to="/login" className={CTA}>Log in</Link>
              <Link to="/login?mode=signup" className="text-base font-medium underline underline-offset-4">Create an account</Link>
            </div>
          </div>
          <SummitArt className="mx-auto w-full max-w-md" />
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-lab-muted">
        <span className="flex items-center gap-2"><LabMark className="size-5" /> {APP_NAME}</span>
        <span>Demo build. Accounts are stored on this device only.</span>
      </footer>
    </div>
  );
}
