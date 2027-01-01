"use client";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { check, readSheet, type Answer, type Result } from "@/lib/answer";
import { setEntry, update, useSaved, type SheetEntry } from "@/lib/storage";
import { AnswerBox, VerdictLine } from "./AnswerBox";

export interface ShownPart {
  id: string;
  ask: ReactNode;
  answer: Answer;
  options?: ReactNode[];
  marks?: ReactNode[];
  hint?: ReactNode;
  solution: ReactNode;
}
export interface ShownQuestion {
  title: string;
  points: number;
  given?: ReactNode;
  parts: ShownPart[];
  lessons: { id: string; title: string; href: string }[];
}

/** The share of a part that counts: 1 for right, the reader's own mark for a proof, nothing after a look at the solution. */
export const earned = (answer: Answer, e?: SheetEntry) => (!e ? 0 : answer.kind === "own" ? (e.mark ?? 0) : e.verdict === "right" && !e.seen ? 1 : 0);

const EMPTY: SheetEntry = { text: "" };

export function PaperView({ slug, minutes, questions }: { slug: string; minutes: number; questions: ShownQuestion[] }) {
  const sheets = useSaved().sheets;
  const [pasted, setPasted] = useState("");
  const [told, setTold] = useState("");
  const key = (id: string) => `${slug}/${id}`;
  const all = questions.flatMap((q, i) => q.parts.map((p) => ({ p, id: `${i + 1}${p.id}`, worth: q.points / q.parts.length })));
  const total = questions.reduce((s, q) => s + q.points, 0);
  const score = all.reduce((s, { p, id, worth }) => s + worth * earned(p.answer, sheets[key(id)]), 0);
  const judged = all.filter(({ id }) => sheets[key(id)]?.verdict ?? sheets[key(id)]?.mark !== undefined).length;
  const again = questions.filter((q, i) => q.parts.some((p) => { const e = sheets[key(`${i + 1}${p.id}`)]; return e && (e.verdict ?? e.mark) !== undefined && earned(p.answer, e) < 1; }));

  const judge = (answer: Answer, e: SheetEntry): SheetEntry => (answer.kind === "own" || !e.text.trim() ? e : { ...e, verdict: check(e.text, answer).verdict });
  function checkAll() {
    update((s) => ({ sheets: { ...s.sheets, ...Object.fromEntries(all.filter(({ id }) => s.sheets[key(id)]).map(({ p, id }) => [key(id), judge(p.answer, s.sheets[key(id)])])) } }));
  }
  function paste() {
    const { found, missed } = readSheet(pasted, all.map((x) => x.id));
    update((s) => {
      const next = { ...s.sheets };
      for (const { p, id } of all) {
        if (!(id in found)) continue;
        const letter = p.answer.kind === "choice" ? found[id].trim().toLowerCase().charCodeAt(0) - 97 : undefined;
        next[key(id)] = judge(p.answer, { ...(next[key(id)]?.seen ? { seen: true as const } : {}), text: letter === undefined ? found[id] : String(letter) });
      }
      return { sheets: next };
    });
    const n = Object.keys(found).length;
    setTold(`${n} ${n === 1 ? "answer" : "answers"} filled in and checked.${missed.length ? ` Not understood: ${missed.slice(0, 4).join(" / ")}` : ""}`);
  }
  function clear() {
    if (!confirm("Delete all your answers to this paper?")) return;
    update((s) => ({ sheets: Object.fromEntries(Object.entries(s.sheets).filter(([k]) => !k.startsWith(`${slug}/`))) }));
    setTold("");
  }

  return (
    <>
      <div className="glass flex flex-wrap items-center gap-x-7 gap-y-3 rounded-2xl px-5 py-4">
        <p className="mr-auto" role="status" data-score>
          <strong className="font-title text-[1.5rem] tabular-nums">{Number(score.toFixed(1))}</strong> of {total} points, <span className="text-ink-2">{judged} of {all.length} parts checked</span>
        </p>
        <Clock minutes={minutes} />
      </div>

      <details className="glass mt-4 rounded-2xl px-5 py-3">
        <summary className="py-1 font-semibold">Paste all your answers at once</summary>
        <p className="mt-2 text-ink-2">
          One answer on each line, with its number: <code>1a: 3/8</code>. For a question with options, give the letter. Proofs and explanations go into their own boxes below.
        </p>
        <label className="sr-only" htmlFor="sheet">
          All answers
        </label>
        <textarea id="sheet" className="field mt-3 block min-h-40 w-full font-mono text-[0.96rem]" value={pasted} placeholder={all.slice(0, 3).map((x) => `${x.id}: `).join("\n")} onChange={(e) => setPasted(e.target.value)} />
        <button type="button" className="btn btn-main mt-3 min-h-11" disabled={!pasted.trim()} onClick={paste}>
          Fill in and check
        </button>
        <p role="status" className="mt-2 min-h-6 text-ink-2">
          {told}
        </p>
      </details>

      <ol className="mt-10">
        {questions.map((q, i) => (
          <li key={q.title} id={`question-${i + 1}`} className="scroll-mt-28 border-t border-line py-8">
            <h2 className="text-[1.45rem]">
              {i + 1}. {q.title}
            </h2>
            <p className="mt-1 text-[0.95rem] text-ink-2">{q.points} points</p>
            {q.given && <div className="mt-3 text-[1.08rem] leading-relaxed">{q.given}</div>}
            {q.parts.map((p) => (
              <PartView key={p.id} id={`${i + 1}${p.id}`} part={p} entry={sheets[key(`${i + 1}${p.id}`)] ?? EMPTY} save={(e) => setEntry("sheets", key(`${i + 1}${p.id}`), e)} judge={(e) => judge(p.answer, e)} />
            ))}
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap gap-3 border-t border-line pt-7">
        <button type="button" className="btn btn-main min-h-12 px-6" onClick={checkAll}>
          Check the whole paper
        </button>
        <button type="button" className="btn min-h-12 px-5" onClick={clear}>
          Start again
        </button>
      </div>
      {again.length > 0 && (
        <section className="mt-8">
          <h2 className="text-[1.4rem]">Read these again</h2>
          <ul className="mt-3 space-y-1.5">
            {[...new Map(again.flatMap((q) => q.lessons).map((l) => [l.id, l])).values()].map((l) => (
              <li key={l.id}>
                <Link href={l.href}>
                  {l.id} {l.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function PartView({ id, part, entry, save, judge }: { id: string; part: ShownPart; entry: SheetEntry; save: (e: SheetEntry) => void; judge: (e: SheetEntry) => SheetEntry }) {
  const [hint, setHint] = useState(false);
  const [open, setOpen] = useState(false);
  const { answer } = part;
  const result: Result | undefined = entry.verdict && (answer.kind === "own" ? undefined : check(entry.text, answer));
  const edit = (text: string) => save({ ...entry, text, verdict: undefined });
  function look() {
    // Looking is free once the answer is right, and for the parts that the reader marks.
    if (!open && answer.kind !== "own" && entry.verdict !== "right" && !entry.seen) save({ ...entry, seen: true });
    setOpen(!open);
  }
  const buttons = (
    <>
      {part.hint && (
        <button type="button" className="btn min-h-11" aria-expanded={hint} onClick={() => setHint(!hint)}>
          Hint
        </button>
      )}
      <button type="button" className="btn min-h-11" aria-expanded={open} onClick={look}>
        {open ? "Hide the solution" : "Solution"}
      </button>
    </>
  );
  return (
    <div data-part-of-paper={id} className="mt-6">
      <div className="flex gap-3 text-[1.08rem] leading-relaxed">
        {part.id && <strong className="pt-2">({part.id})</strong>}
        <div className="min-w-0 flex-1">{part.ask}</div>
      </div>
      <div className={part.id ? "sm:pl-8" : ""}>
        {(answer.kind === "value" || answer.kind === "formula") && (
          <>
            <AnswerBox label={`Answer to ${id}`} value={entry.text} unit={answer.kind === "value" ? answer.unit : undefined} onChange={edit} onCheck={() => save(judge(entry))}>
              {buttons}
            </AnswerBox>
            {answer.kind === "formula" && <p className="mt-1 text-[0.93rem] text-ink-2">A formula in {Object.keys(answer.in).join(", ")}</p>}
          </>
        )}
        {answer.kind === "choice" && (
          <fieldset className="mt-3">
            <legend className="sr-only">Options for {id}</legend>
            <div className="grid gap-2">
              {part.options!.map((o, j) => (
                <label key={j} className="flex min-h-11 items-start gap-3 rounded-lg border border-line bg-sheet px-4 py-2.5 has-checked:border-ink">
                  <input type="radio" className="mt-1.5" name={`part-${id}`} checked={entry.text === String(j)} onChange={() => edit(String(j))} />
                  <span>
                    {String.fromCharCode(97 + j)}. {o}
                  </span>
                </label>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2.5">
              <button type="button" className="btn min-h-11" disabled={!entry.text} onClick={() => save(judge(entry))}>
                Check
              </button>
              {buttons}
            </div>
          </fieldset>
        )}
        {answer.kind === "own" && (
          <>
            <label className="sr-only" htmlFor={`own-${id}`}>
              Answer to {id}
            </label>
            <textarea id={`own-${id}`} className="field mt-3 block min-h-28 w-full text-[1rem]" value={entry.text} placeholder="Write your argument, here or on paper" onChange={(e) => edit(e.target.value)} />
            <div className="mt-3 flex flex-wrap gap-2.5">{buttons}</div>
          </>
        )}
        {answer.kind !== "own" && <VerdictLine result={result} />}
        {entry.seen && answer.kind !== "own" && <p className="text-[0.95rem] text-ink-2">You opened the solution first, so this part earns no points.</p>}
        {hint && <div className="mt-2 border-l-2 border-line pl-4 leading-relaxed">{part.hint}</div>}
        {open && (
          <div data-solution className="mt-2 border-l-2 border-line pl-4 text-[1.04rem] leading-relaxed">
            {part.solution}
            {answer.kind === "own" && (
              <div className="my-3">
                <p>A full answer has:</p>
                <ul className="my-2 list-disc pl-5">
                  {part.marks!.map((m, j) => (
                    <li key={j}>{m}</li>
                  ))}
                </ul>
                <div role="group" aria-label={`Your mark for ${id}`} className="flex flex-wrap gap-2.5">
                  {([[0, "Not there yet"], [0.5, "Partly"], [1, "All of it"]] as const).map(([m, name]) => (
                    <button key={m} type="button" aria-pressed={entry.mark === m} className={`btn min-h-11 ${entry.mark === m ? "btn-main" : ""}`} onClick={() => save({ ...entry, mark: m })}>
                      {name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/** Runs only when asked, and never stops the reader. */
function Clock({ minutes }: { minutes: number }) {
  const [ends, setEnds] = useState<number>();
  const [left, setLeft] = useState(minutes * 60);
  useEffect(() => {
    if (!ends) return;
    const id = setInterval(() => setLeft(Math.max(0, Math.ceil((ends - Date.now()) / 1000))), 500);
    return () => clearInterval(id);
  }, [ends]);
  return (
    <div className="flex items-center gap-3">
      <span role="timer" className="tabular-nums">
        {ends ? (left ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} left` : "Time is up. You can go on.") : `${minutes} minutes`}
      </span>
      <button
        type="button"
        className="btn"
        onClick={() => {
          setLeft(minutes * 60);
          setEnds(ends ? undefined : Date.now() + minutes * 60_000);
        }}
      >
        {ends ? "Stop the clock" : "Start the clock"}
      </button>
    </div>
  );
}
