"use client";
import { useState, type ReactNode } from "react";
import { setEntry, useSaved } from "@/lib/storage";

interface Shown {
  question: ReactNode;
  options: { text: ReactNode; why: ReactNode; correct: boolean }[];
}

export function QuizView({ lesson, questions }: { lesson: string; questions: Shown[] }) {
  // The first answer to each question counts. Later picks are for reading the explanations.
  const [first, setFirst] = useState<Record<number, number>>({});
  const [shown, setShown] = useState<Record<number, number>>({});
  const best = useSaved().quiz[lesson];
  const right = (answers: Record<number, number>) => Object.entries(answers).filter(([q, o]) => questions[Number(q)].options[o].correct).length;
  const finished = Object.keys(first).length === questions.length;

  function pick(q: number, o: number) {
    setShown({ ...shown, [q]: o });
    if (first[q] !== undefined) return;
    const next = { ...first, [q]: o };
    setFirst(next);
    if (Object.keys(next).length === questions.length && right(next) >= (best?.right ?? 0)) setEntry("quiz", lesson, { right: right(next), of: questions.length });
  }

  return (
    <div className="font-sans" data-quiz={lesson}>
      <ol className="!list-none !pl-0">
        {questions.map((q, i) => (
          <li key={i} className="!my-0 border-t border-line py-5">
            <fieldset>
              <legend className="text-[1.08rem] font-semibold leading-snug">
                {i + 1}. {q.question}
              </legend>
              <div className="mt-3 grid gap-2">
                {q.options.map((o, j) => {
                  const open = shown[i] === j;
                  return (
                    <div key={j}>
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => pick(i, j)}
                        className={`flex min-h-11 w-full items-start gap-3 rounded-lg border px-4 py-2.5 text-left leading-snug hover:bg-wash ${open ? (o.correct ? "border-good" : "border-bad") : "border-line"} bg-sheet`}
                      >
                        <span className="flex-1">{o.text}</span>
                        {open && <strong className="shrink-0">{o.correct ? "Right" : "Wrong"}</strong>}
                      </button>
                      {open && <p className="!my-0 px-4 py-2.5 text-[1rem] leading-relaxed text-ink-2">{o.why}</p>}
                    </div>
                  );
                })}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>
      {finished && (
        <p role="status" className="flex flex-wrap items-center gap-4 border-t border-line pt-5">
          <span>
            {right(first)} of {questions.length} right first time.
          </span>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setFirst({});
              setShown({});
            }}
          >
            Take it again
          </button>
        </p>
      )}
    </div>
  );
}
