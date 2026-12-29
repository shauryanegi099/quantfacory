"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { hrefOf, LESSONS, MODULES } from "@/content/curriculum";
import { STAGES } from "@/content/research";
import { int } from "@/lib/format";
import { download } from "@/lib/python/notebook";
import { isDue, wait } from "@/lib/review";
import { nextLesson, ROUTES } from "@/lib/route";
import { exportText, importText, update, useSaved, type Saved } from "@/lib/storage";
import { dayKey, lastWeek, streak } from "@/lib/streak";
import { CourseFan } from "./CourseFan";
import { PlanAhead } from "./PlanAhead";

const GOALS = [10, 20, 30, 45, 60, 90];

export function HomeView() {
  const saved = useSaved();
  const [now, setNow] = useState<Date>();
  useEffect(() => {
    const read = () => setNow(new Date());
    const first = setTimeout(read);
    const id = setInterval(read, 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  const doneCount = LESSONS.filter((l) => saved.done[l.id]).length;
  const next = nextLesson(saved);
  const place = next && saved.place[next.id];
  const cards = Object.values(saved.cards);
  const due = now ? cards.filter((c) => isDue(c, now)).length : 0;
  const nextCard = cards.toSorted((a, b) => a.due.localeCompare(b.due))[0];
  const stage = STAGES.find((s) => s.tasks.some((t) => !saved.research[t.id]));
  const task = stage?.tasks.find((t) => !saved.research[t.id]);

  return (
    <div className="pb-24">
      <div className="relative">
        <div className="relative z-10 px-4 pt-8 sm:px-6 split:px-10 split:pt-10">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <h1 className="text-[3rem] sm:text-[4.4rem]">Today</h1>
            <label className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pb-1.5 text-ink-2">
              Your route
              <select className="field max-w-full" value={saved.route} onChange={(e) => update(() => ({ route: e.target.value as Saved["route"] }))}>
                {(Object.keys(ROUTES) as Saved["route"][]).map((r) => (
                  <option key={r} value={r}>
                    {ROUTES[r].name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-6 grid items-start gap-4 split:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
            <ol className="glass glass-blur rounded-[20px] px-5 sm:px-7">
              <Item
                kind="Lesson"
                main
                title={next ? next.title : "You have finished every lesson written so far"}
                action={
                  <Link href={next ? `${hrefOf(next.id)}${place ? `#${place.part}` : ""}` : "/scenes/"} className="btn btn-main min-h-12 px-6 text-[1.05rem]">
                    {next ? (place ? "Carry on" : "Start") : "Open the animations"}
                  </Link>
                }
              >
                {next ? (
                  <>
                    {place ? `You stopped at “${place.title}”.` : `Lesson ${next.id}, about ${next.minutes} minutes.`} <Link href={`/map/#module-${next.module}`}>Choose another</Link>
                  </>
                ) : (
                  "More are on the way."
                )}
              </Item>
              <Item
                kind="Review"
                title={due ? `${due} ${due === 1 ? "card is" : "cards are"} due` : cards.length ? "Nothing is due" : "No cards yet"}
                action={
                  due > 0 && (
                    <Link href="/review/" className="btn">
                      Review
                    </Link>
                  )
                }
              >
                {due ? `About ${Math.max(1, Math.round(due / 2))} ${due <= 3 ? "minute" : "minutes"}.` : nextCard && now ? `The next one comes back in ${wait(nextCard, now)}.` : "They arrive when you finish your first lesson."}
              </Item>
              <Item
                kind="Papers"
                title={task ? task.text : "Every stage is done"}
                action={
                  <Link href={stage ? `/research/${stage.slug}/` : "/research/"} className="btn">
                    {stage ? `Open stage ${STAGES.indexOf(stage) + 1}` : "Open the guide"}
                  </Link>
                }
              >
                {stage ? `Stage ${STAGES.indexOf(stage) + 1} of ${STAGES.length}: ${stage.title.toLowerCase()}. When you are ready for it.` : ""}
              </Item>
            </ol>
            <Habit saved={saved} now={now} />
          </div>
        </div>
        {/* The glass above overlaps the top of the fan. */}
        <div className="mt-4 split:-mt-36">
          <CourseFan done={doneCount} />
        </div>
      </div>

      <div className="px-4 sm:px-6 split:px-10">
        <p className="mt-6 max-w-[46rem] leading-relaxed text-ink-2">
          This is your course as a random walk. The dot is you, with {doneCount} of {LESSONS.length} lessons done. Ahead are 140 simulated futures, and the green curve holds about 95% of them at any point. Finish a lesson and the dot moves. <span className="max-md:hidden">Click anywhere to open the lesson there.</span>
        </p>
        <PlanAhead saved={saved} now={now} />
        <Modules done={saved.done} />
        <Backup />
      </div>
    </div>
  );
}

function Item({ kind, title, children, action, main = false }: { kind: string; title: string; children: ReactNode; action: ReactNode; main?: boolean }) {
  return (
    <li className={`grid gap-x-6 gap-y-3 border-b border-line last:border-b-0 sm:grid-cols-[4rem_minmax(0,1fr)_auto] sm:items-center ${main ? "py-6" : "py-4"}`}>
      <span className="text-[0.95rem] text-ink-2">{kind}</span>
      <div>
        <h2 className={main ? "text-[1.55rem] sm:text-[2rem]" : "!font-sans !text-[1.08rem] !font-semibold !leading-snug !tracking-normal [font-stretch:100%]"}>{title}</h2>
        <p className="mt-1 text-[1rem] leading-relaxed text-ink-2">{children}</p>
      </div>
      <div className="sm:text-right">{action}</div>
    </li>
  );
}

/** Minutes today against the goal, the last seven days, and the streak. */
function Habit({ saved, now }: { saved: Saved; now?: Date }) {
  const today = now && saved.days[dayKey(now)];
  const minutes = (today?.seconds ?? 0) / 60;
  const share = Math.min(minutes / saved.goal, 1);
  const run = now ? streak(saved.days, now) : 0;
  return (
    <section aria-label="Your goal and streak" className="glass glass-blur rounded-[20px] px-5 py-6 sm:px-7">
      <p className="flex items-baseline gap-2.5">
        <strong className="font-title text-[2.7rem] leading-none tabular-nums tracking-tight [font-stretch:112%]">{int(Math.floor(minutes))}</strong>
        <span className="text-[1.05rem] text-ink-2">
          of{" "}
          <label>
            <span className="sr-only">Daily goal in minutes</span>
            <select className="cursor-pointer rounded-md bg-wash px-1.5 py-0.5 font-semibold text-ink" value={saved.goal} onChange={(e) => update((s) => ({ goal: Number(e.target.value), days: now && s.days[dayKey(now)] ? { ...s.days, [dayKey(now)]: { ...s.days[dayKey(now)], goal: Number(e.target.value) } } : s.days }))}>
              {GOALS.map((g) => (
                <option key={g} value={g}>
                  {g} minutes
                </option>
              ))}
            </select>
          </label>{" "}
          today
        </span>
      </p>
      <div className="mt-4 h-1.5 rounded-full bg-wash">
        <div className="h-full rounded-full bg-link transition-[width]" style={{ width: `${100 * share}%` }} />
      </div>
      <ol className="mt-7 flex justify-between gap-1" aria-label="The last seven days">
        {(now ? lastWeek(saved.days, now) : []).map((d) => (
          <li key={d.key} className="flex flex-col items-center gap-2 text-[0.88rem]">
            <span className="relative grid size-9 place-items-center" role="img" aria-label={`${d.name}: ${d.met ? "goal met" : `${Math.round(100 * d.share)}% of the goal`}`}>
              <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden>
                <circle cx="18" cy="18" r="15.5" fill={d.met ? "var(--link)" : "none"} stroke="var(--line)" strokeWidth="3" />
                {d.share > 0 && <circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--link)" strokeWidth="3" strokeDasharray={`${97.4 * d.share} 97.4`} />}
              </svg>
              {d.met && (
                <svg viewBox="0 0 24 24" className="relative size-4 text-link-ink" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
              )}
            </span>
            <span className={d.today ? "font-semibold" : "text-ink-2"}>{d.name}</span>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-[1.05rem] leading-relaxed">
        {run ? (
          <>
            <strong>
              {run} {run === 1 ? "day" : "days"} in a row.
            </strong>{" "}
            <span className="text-ink-2">{share >= 1 ? "Today counts already." : "Reach the goal today to keep it going."}</span>
          </>
        ) : (
          <span className="text-ink-2">Reach the goal today to start a streak. Only time spent on study pages counts.</span>
        )}
      </p>
    </section>
  );
}

function Modules({ done }: { done: Record<string, string> }) {
  return (
    <section className="glass mt-12 rounded-[20px] px-5 py-7 sm:px-8">
      <h2 className="text-[1.5rem]">Modules</h2>
      <ul className="mt-5 grid gap-x-12 gap-y-1 sm:grid-cols-2 split:grid-cols-3">
        {MODULES.map((m) => {
          const n = m.lessons.filter((l) => done[l.id]).length;
          return (
            <li key={m.id}>
              <Link href={`/map/#module-${m.id}`} className="group block py-2 text-ink no-underline">
                <span className="flex justify-between gap-4 text-[1rem]">
                  <span className="group-hover:underline">{m.title}</span>
                  <span className="shrink-0 tabular-nums text-ink-2">
                    {n} of {m.lessons.length}
                  </span>
                </span>
                <span className="mt-1.5 flex h-1 gap-0.5" aria-hidden>
                  {m.lessons.map((l) => (
                    <i key={l.id} className={`h-full flex-1 ${done[l.id] ? "bg-link" : "bg-line"}`} />
                  ))}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Backup() {
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  async function load(file: File | undefined) {
    if (!file) return;
    try {
      importText(await file.text());
      setMessage("Progress loaded.");
    } catch (e) {
      setMessage(`${(e as Error).message}. Nothing was changed.`);
    }
    if (input.current) input.current.value = "";
  }
  return (
    <section className="mt-12">
      <h2 className="text-[1.5rem]">Keep your progress safe</h2>
      <p className="mt-2 max-w-[42rem] leading-relaxed">Everything you do is saved in this browser only. Clearing its data would erase it, so save a copy now and then. Loading a copy replaces what is here.</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className="btn" onClick={() => download("random-walk-progress.json", exportText())}>
          Save a copy
        </button>
        <input ref={input} type="file" accept=".json,application/json" className="sr-only" tabIndex={-1} aria-label="Load a saved copy" onChange={(e) => load(e.target.files?.[0])} />
        <button type="button" className="btn" onClick={() => input.current?.click()}>
          Load a copy
        </button>
        <span role="status">{message}</span>
      </div>
    </section>
  );
}
