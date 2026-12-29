"use client";
/** Timed questions with no feedback until the end, as in an interview. */
import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Rich } from "@/components/lesson/Rich";
import { hrefOf, lesson, MODULES } from "@/content/curriculum";
import { STUDY } from "@/content/generated/study";
import { mixedPaper, MODULE_PASS, MODULE_QUESTIONS, modulePaper, professorPaper, shuffle } from "@/lib/exam";
import type { LessonData } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { grade, GRADES } from "@/lib/review";
import { setEntry, update, useSaved } from "@/lib/storage";
import { loadStudy, LOAD_FAILED } from "@/lib/use-study";

interface Source {
  id: string;
  lessonName: string;
  href: string;
  question: ReactNode;
  plain: string;
}
type Pick = Source & { kind: "pick"; options: { text: ReactNode; plain: string; why: ReactNode; correct: boolean }[] };
type Recall = Source & { kind: "recall"; answer: ReactNode };
interface Defend {
  kind: "defend";
  id: string;
  question: ReactNode;
  plain: string;
}
type Question = Pick | Recall | Defend;

interface Answer {
  picked?: number;
  text: string;
  /** right, wrong, or still to be marked by the reader */
  right?: boolean;
  late: boolean;
}

interface Stage {
  slug: string;
  name: string;
  gate: string;
  tasks: string[];
  questions: string[];
}

type Kind = "interview" | "module" | "professor";
interface Paper {
  kind: Kind;
  title: string;
  seconds: number;
  questions: Question[];
  /** lessons that a good result may mark as finished */
  covers?: string[];
}

const LONGER = "min-h-28 w-full resize-y rounded-xl border border-line bg-sheet px-4 py-3 font-serif text-[1.12rem] leading-relaxed";

function questionsOf(id: string, { quiz, cards }: LessonData): { picks: Pick[]; recalls: Recall[] } {
  const from = { lessonName: `${id} ${lesson(id).title}`, href: hrefOf(id) };
  return {
    picks: quiz.map((q, i) => ({
      kind: "pick",
      id: `${id}/quiz-${i + 1}`,
      ...from,
      question: <Rich>{q.question}</Rich>,
      plain: q.question,
      options: q.options.map((o) => ({ text: <Rich>{o.text}</Rich>, plain: o.text, why: <Rich>{o.why}</Rich>, correct: o.correct ?? false })),
    })),
    recalls: cards.map((c) => ({ kind: "recall", id: c.id, ...from, question: <Rich>{c.front}</Rich>, plain: c.front, answer: <Rich>{c.back}</Rich> })),
  };
}

/** Different questions every time. */
const freshRng = () => createRng(Date.now() % 2 ** 32);

/** Every lesson has at least four questions with options and four cards. */
const PER_LESSON = 8;

export function ExamView({ stages }: { stages: Stage[] }) {
  const [paper, setPaper] = useState<Paper>();
  const [answers, setAnswers] = useState<Answer[]>([]);

  function begin(next: Paper) {
    setAnswers([]);
    setPaper(next);
    scrollTo(0, 0);
  }
  if (!paper) return <Setup stages={stages} onBegin={begin} />;
  if (answers.length < paper.questions.length)
    return <Sitting key={answers.length} paper={paper} index={answers.length} onAnswer={(a) => setAnswers([...answers, a])} onStop={() => setPaper(undefined)} />;
  return <Marks paper={paper} answers={answers} onMark={(i, right) => setAnswers(answers.map((a, j) => (j === i ? { ...a, right } : a)))} onAgain={() => setPaper(undefined)} />;
}

/** The end of a module links to its exam as /exam/#module-7. */
function useLinkedModule() {
  const hash = useSyncExternalStore(
    (tell) => {
      addEventListener("hashchange", tell);
      return () => removeEventListener("hashchange", tell);
    },
    () => location.hash,
    () => "",
  );
  const found = /^#module-(\d+)$/.exec(hash);
  return found ? Number(found[1]) : undefined;
}

function Setup({ stages, onBegin }: { stages: Stage[]; onBegin: (p: Paper) => void }) {
  const saved = useSaved();
  const [length, setLength] = useState(8);
  const [seconds, setSeconds] = useState(60);
  const [minutes, setMinutes] = useState(3);
  const reached = Math.max(stages.findIndex((s) => s.tasks.some((t) => !saved.research[t])), 0);
  const [chosen, setChosen] = useState<number>();
  const stage = chosen ?? reached;

  const [state, setState] = useState<"ready" | "loading" | "failed">("ready");
  const ready = MODULES.map((m) => ({ ...m, written: m.lessons.filter((l) => STUDY[l.id]).map((l) => l.id) })).filter((m) => m.written.length);
  const firstOpen = ready.find((m) => m.written.some((id) => !saved.done[id])) ?? ready[0];
  const [chosenModule, setChosenModule] = useState<number>();
  const linked = useLinkedModule();
  const moduleSection = useRef<HTMLElement>(null);
  useEffect(() => {
    if (linked === undefined) return;
    const frame = requestAnimationFrame(() => moduleSection.current?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [linked]);
  const mod = ready.find((m) => m.id === (chosenModule ?? linked)) ?? firstOpen;
  const finished = Object.keys(STUDY).filter((id) => saved.done[id] !== undefined);
  const any = finished.length > 0;
  const pool = any ? finished : Object.keys(STUDY);
  const most = PER_LESSON * pool.length;
  const past = Object.entries(saved.exams).toSorted((a, b) => b[0].localeCompare(a[0])).slice(0, 5);

  const mixed = <T extends Pick | Recall>(q: T, rng: ReturnType<typeof createRng>) => (q.kind === "pick" ? { ...q, options: shuffle(q.options, rng) } : q);

  async function moduleExam() {
    const rng = freshRng();
    setState("loading");
    try {
      const parts = Object.entries(await loadStudy(mod.written)).map(([id, data]) => questionsOf(id, data));
      const questions = modulePaper<Pick | Recall>(parts, MODULE_QUESTIONS, rng);
      onBegin({ kind: "module", title: `Module ${mod.id}: ${mod.title}`, seconds: 90, questions: questions.map((q) => mixed(q, rng)), covers: mod.written });
    } catch {
      setState("failed");
    }
  }

  async function interview() {
    const rng = freshRng();
    const count = Math.min(length, most);
    setState("loading");
    try {
      // As many lessons as questions is enough for a good mixture.
      const parts = Object.entries(await loadStudy(shuffle(pool, rng).slice(0, count))).map(([id, data]) => questionsOf(id, data));
      const questions = mixedPaper<Pick | Recall>(parts.flatMap((p) => p.picks), parts.flatMap((p) => p.recalls), count, rng);
      onBegin({ kind: "interview", title: "Interview", seconds, questions: questions.map((q) => mixed(q, rng)) });
    } catch {
      setState("failed");
    }
  }

  return (
    <div className="px-4 pb-28 pt-12 sm:px-6 split:px-10 split:pt-16">
      <h1 className="text-[3rem] sm:text-[4.4rem]">Exam</h1>
      <p className="mt-5 max-w-[42rem] text-[1.12rem] leading-relaxed text-ink-2">A clock runs on every question, and you hear nothing about your answers until the end. That is how interviews and gate quizzes feel, so practise it here.</p>
      {state === "failed" && (
        <p role="status" className="mt-6 text-bad">
          {LOAD_FAILED}
        </p>
      )}
      <div className="mt-12 grid gap-x-12 gap-y-14 split:grid-cols-3">
        <section className="border-t-2 border-ink pt-6">
          <h2 className="text-[1.9rem]">Interview</h2>
          <p className="mt-3 max-w-[34rem] text-[1.05rem] leading-relaxed text-ink-2">
            Quick questions in random order, some with options and some from memory. {any ? "They come from the lessons you have finished." : "You have not finished a lesson yet, so they come from every lesson written so far."}
          </p>
          <div className="mt-6 flex flex-wrap gap-6">
            <Select label="Questions" value={Math.min(length, most)} options={[5, 8, 12, 20].filter((n) => n <= most).map((n) => [n, String(n)])} onChange={setLength} />
            <Select label="Time for each" value={seconds} options={[[30, "30 seconds"], [60, "1 minute"], [120, "2 minutes"]]} onChange={setSeconds} />
          </div>
          <button
            type="button"
            className="btn btn-main mt-7 min-h-12 px-7 text-[1.05rem]"
            disabled={state === "loading"}
            onClick={interview}
          >
            {state === "loading" ? "Getting your questions" : "Start the interview"}
          </button>
        </section>
        <section ref={moduleSection} className="scroll-mt-28 border-t-2 border-ink pt-6">
          <h2 className="text-[1.9rem]">Module</h2>
          <p className="mt-3 max-w-[34rem] text-[1.05rem] leading-relaxed text-ink-2">Ten questions from one module, ninety seconds each. Take it after the module, or before it: with eight right you may skip the module.</p>
          <div className="mt-6">
            <Select label="Module" value={mod.id} options={ready.map((m) => [m.id, `${m.id} ${m.title}`])} onChange={setChosenModule} />
          </div>
          <button type="button" className="btn btn-main mt-7 min-h-12 px-7 text-[1.05rem]" disabled={state === "loading"} onClick={moduleExam}>
            {state === "loading" ? "Getting your questions" : "Take the module exam"}
          </button>
        </section>
        <section className="border-t-2 border-ink pt-6">
          <h2 className="text-[1.9rem]">Sceptical professor</h2>
          <p className="mt-3 max-w-[34rem] text-[1.05rem] leading-relaxed text-ink-2">Questions about your two papers, for one stage of the guide. There is no answer key. You write your defence against the clock, then copy it and have it marked.</p>
          <div className="mt-6 flex flex-wrap gap-6">
            <Select label="Stage" value={stage} options={stages.map((s, i) => [i, s.name])} onChange={setChosen} />
            <Select label="Time for each" value={minutes} options={[[2, "2 minutes"], [3, "3 minutes"], [5, "5 minutes"]]} onChange={setMinutes} />
          </div>
          <button
            type="button"
            className="btn btn-main mt-7 min-h-12 px-7 text-[1.05rem]"
            onClick={() => {
              const rng = freshRng();
              onBegin({ kind: "professor", title: stages[stage].name, seconds: 60 * minutes, questions: professorPaper(stages, stage, rng).map((q, i) => ({ kind: "defend", id: `${stage}-${i}`, question: q, plain: q })) });
            }}
          >
            Face the professor
          </button>
        </section>
      </div>
      {past.length > 0 && (
        <section className="mt-16 border-t border-line pt-7">
          <h2 className="text-[1.4rem]">Your last exams</h2>
          <ul className="mt-4 max-w-[42rem]">
            {past.map(([at, e]) => (
              <li key={at} className="flex justify-between gap-6 border-b border-line py-2.5">
                <span>
                  {e.kind}, <span className="text-ink-2">{new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}</span>
                </span>
                <strong className="tabular-nums">
                  {e.right} of {e.of}
                </strong>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Select({ label, value, options, onChange }: { label: string; value: number; options: [number, string][]; onChange: (v: number) => void }) {
  return (
    <label className="text-[0.95rem] text-ink-2">
      {label}
      <select className="field mt-1.5 block max-w-[19rem] text-ink" value={value} onChange={(e) => onChange(Number(e.target.value))}>
        {options.map(([v, name]) => (
          <option key={v} value={v}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}

function Sitting({ paper, index, onAnswer, onStop }: { paper: Paper; index: number; onAnswer: (a: Answer) => void; onStop: () => void }) {
  const q = paper.questions[index];
  const [left, setLeft] = useState(paper.seconds);
  const [picked, setPicked] = useState<number>();
  const [text, setText] = useState("");

  function submit(late: boolean) {
    const right = q.kind === "pick" ? picked !== undefined && q.options[picked].correct : undefined;
    onAnswer({ picked, text: text.trim(), right, late });
  }
  const timeUp = useEffectEvent(() => submit(true));
  useEffect(() => {
    const ends = Date.now() + paper.seconds * 1000;
    const id = setInterval(() => {
      const rest = (ends - Date.now()) / 1000;
      setLeft(Math.max(rest, 0));
      if (rest <= 0) {
        clearInterval(id);
        timeUp();
      }
    }, 200);
    return () => clearInterval(id);
  }, [paper.seconds]);

  const s = Math.ceil(left);
  const low = left < Math.min(15, paper.seconds / 4);
  return (
    <div data-exam className="flex min-h-dvh flex-col">
      <div className="h-1.5 bg-wash" aria-hidden>
        <div className={`h-full transition-[width] duration-200 ease-linear ${low ? "bg-random" : "bg-link"}`} style={{ width: `${(100 * left) / paper.seconds}%` }} />
      </div>
      <div className="flex items-center gap-5 px-4 py-4 sm:px-6 split:px-10">
        <span className="mr-auto text-ink-2">
          {paper.title}, {index + 1} of {paper.questions.length}
        </span>
        <strong role="timer" className="font-title text-[1.5rem] tabular-nums [font-stretch:112%]">
          {Math.floor(s / 60)}:{String(s % 60).padStart(2, "0")}
        </strong>
        <button type="button" className="btn" onClick={onStop}>
          Stop
        </button>
      </div>
      <form
        className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 pb-24 pt-6 sm:px-6"
        onSubmit={(e) => {
          e.preventDefault();
          submit(false);
        }}
      >
        <h1 id="question" className="!font-serif text-[1.7rem] !font-medium !leading-snug !tracking-normal [font-stretch:100%] sm:text-[2.2rem]">
          {q.question}
        </h1>
        {q.kind === "pick" ? (
          <div role="radiogroup" aria-labelledby="question" className="mt-9 grid gap-2.5">
            {q.options.map((o, i) => (
              <label key={i} className={`flex min-h-13 cursor-pointer items-center gap-4 rounded-lg border px-5 py-3 text-[1.08rem] leading-snug ${picked === i ? "border-link bg-wash" : "border-line hover:bg-wash"}`}>
                <input type="radio" name="option" checked={picked === i} onChange={() => setPicked(i)} className="size-4.5 shrink-0 accent-link" />
                <span>{o.text}</span>
              </label>
            ))}
          </div>
        ) : (
          <textarea aria-labelledby="question" autoFocus rows={q.kind === "defend" ? 8 : 4} value={text} onChange={(e) => setText(e.target.value)} placeholder={q.kind === "defend" ? "Your defence" : "Say it aloud, or write it here"} className={`mt-9 ${LONGER}`} />
        )}
        <div className="mt-7">
          <button type="submit" className="btn btn-main min-h-12 px-7 text-[1.05rem]" disabled={q.kind === "pick" && picked === undefined}>
            {index + 1 < paper.questions.length ? "Next question" : "Finish"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Marks({ paper, answers, onMark, onAgain }: { paper: Paper; answers: Answer[]; onMark: (i: number, right: boolean) => void; onAgain: () => void }) {
  const [endedAt] = useState(() => new Date().toISOString());
  const [copied, setCopied] = useState("");
  const { done } = useSaved();
  const open = answers.filter((a) => a.right === undefined).length;
  const right = answers.filter((a) => a.right).length;
  const passed = paper.kind === "module" && !open && right >= MODULE_PASS * answers.length;
  const unread = (paper.covers ?? []).filter((id) => !done[id]);

  // Kept once everything is marked. A changed mark replaces the record.
  useEffect(() => {
    if (!open) setEntry("exams", endedAt, { kind: paper.title, right, of: answers.length });
  }, [open, right, endedAt, paper.title, answers.length]);

  function mark(i: number, good: boolean) {
    onMark(i, good);
    const q = paper.questions[i];
    if (q.kind !== "recall" || good) return;
    // A card you missed comes back soon.
    const again = GRADES[0].grade;
    update((s) => (s.cards[q.id] ? { cards: { ...s.cards, [q.id]: grade(s.cards[q.id], again, new Date()) } } : {}));
  }

  async function copy() {
    const parts = paper.questions.map((q, i) => `Question ${i + 1}. ${q.plain}\nMy answer: ${answers[i].text || "(nothing)"}${answers[i].late ? " (I ran out of time)" : ""}`);
    const text = ["Mark my answers as a sceptical professor would. Tell me what is wrong, unclear or unsupported in each one, and ask one harder follow-up. Do not rewrite my answers and do not wave me through.", `This was ${paper.title}.`, ...parts].join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied("Copied. Paste it to Claude in your project.");
    } catch {
      setCopied("Your browser did not allow copying.");
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 pb-28 pt-12 sm:px-6 sm:pt-16">
      <h1 className="text-[3rem] sm:text-[4.4rem]">{open ? "Now mark it" : `${right} of ${answers.length}`}</h1>
      <p className="mt-5 max-w-[42rem] text-[1.12rem] leading-relaxed text-ink-2" role="status">
        {open ? `${open} ${open === 1 ? "answer needs" : "answers need"} your own judgement. Be as strict as the person who will ask you next.` : paper.kind === "professor" ? "That is your own verdict. Copy your answers and have them marked by someone who will not be kind." : right === answers.length ? "Everything right, with the clock running." : "Read the ones you missed, then come back to them tomorrow."}
      </p>
      <div className="mt-7 flex flex-wrap items-center gap-3">
        {paper.kind === "professor" && (
          <button type="button" className="btn btn-main" onClick={copy}>
            Copy my answers for Claude
          </button>
        )}
        {passed && unread.length > 0 && (
          <button type="button" className="btn btn-main" onClick={() => update((s) => ({ done: { ...s.done, ...Object.fromEntries(unread.map((id) => [id, new Date().toISOString()])) } }))}>
            Mark {unread.length === 1 ? "its last lesson" : `its ${unread.length} open lessons`} as finished
          </button>
        )}
        {passed && !unread.length && <span>Every lesson of this module that is written counts as finished.</span>}
        <button type="button" className="btn" onClick={onAgain}>
          Another exam
        </button>
        <span role="status">{copied}</span>
      </div>
      <ol className="mt-12">
        {paper.questions.map((q, i) => {
          const a = answers[i];
          return (
            <li key={q.id} className="border-t border-line py-7">
              <div className="flex items-start gap-6">
                <h2 className="mr-auto !font-sans text-[1.15rem] !leading-snug !tracking-normal [font-stretch:100%]">
                  {i + 1}. {q.question}
                </h2>
                {a.right !== undefined && <strong className={a.right ? "text-good" : "text-bad"}>{a.right ? "Right" : q.kind === "defend" ? "Not yet" : "Missed"}</strong>}
              </div>
              {q.kind === "pick" ? (
                <div className="mt-3 space-y-2 leading-relaxed">
                  {a.picked !== undefined && !a.right && (
                    <p>
                      <span className="text-ink-2">You said: </span>
                      {q.options[a.picked].text}. <span className="text-ink-2">{q.options[a.picked].why}</span>
                    </p>
                  )}
                  {a.picked === undefined && <p className="text-ink-2">You ran out of time.</p>}
                  {q.options.map((o, j) =>
                    o.correct ? (
                      <p key={j}>
                        <span className="text-ink-2">Answer: </span>
                        <strong>{o.text}.</strong> <span className="text-ink-2">{o.why}</span>
                      </p>
                    ) : null,
                  )}
                </div>
              ) : (
                <div className="mt-3 space-y-3 leading-relaxed">
                  <p className="whitespace-pre-wrap">
                    <span className="text-ink-2">{a.text ? "You wrote: " : a.late ? "You ran out of time." : "You wrote nothing."}</span>
                    {a.text}
                  </p>
                  {q.kind === "recall" && (
                    <p>
                      <span className="text-ink-2">Answer: </span>
                      {q.answer}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2.5">
                    <button type="button" className="btn" aria-pressed={a.right === true} onClick={() => mark(i, true)}>
                      {q.kind === "recall" ? "I had it" : "I could defend this"}
                    </button>
                    <button type="button" className="btn" aria-pressed={a.right === false} onClick={() => mark(i, false)}>
                      {q.kind === "recall" ? "I missed it" : "Not yet"}
                    </button>
                  </div>
                </div>
              )}
              {q.kind !== "defend" && (
                <p className="mt-3 text-[0.96rem] text-ink-2">
                  From <Link href={q.href}>{q.lessonName}</Link>
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
