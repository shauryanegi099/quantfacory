"use client";
import { useState } from "react";
import { check, type Result } from "@/lib/answer";
import { deal, show, type Drill } from "@/lib/drill";
import { setEntry, useSaved } from "@/lib/storage";
import { Rich } from "@/components/lesson/Rich";
import { AnswerBox, VerdictLine } from "./AnswerBox";
import { Words } from "./Words";

/** One question. New numbers make it a new question, as often as the reader likes. */
export function DrillCard({ drill, id, at, number, from }: { drill: Drill; id: string; at: number; number: number; from?: React.ReactNode }) {
  const [turn, setTurn] = useState(0);
  const [text, setText] = useState("");
  const [result, setResult] = useState<Result>();
  const [open, setOpen] = useState(false);
  const score = useSaved().drills[id] ?? { right: 0, tries: 0 };
  const values = deal(drill, at, turn);
  const answer = drill.answer(values);
  const more = Object.values(drill.vary).some((list) => list.length > 1);

  function mark() {
    const next = check(text, { kind: "value", is: String(answer), tol: drill.tol ?? 0.01, unit: drill.unit });
    // One try for each set of numbers counts, and only before the solution was opened.
    if (next.verdict !== "unreadable" && !open && result?.verdict !== "right") setEntry("drills", id, { right: score.right + (next.verdict === "right" ? 1 : 0), tries: score.tries + 1 });
    setResult(next);
  }
  function again() {
    setTurn(turn + 1);
    setText("");
    setResult(undefined);
    setOpen(false);
  }

  return (
    <li data-drill={id} className="!my-0 border-t border-line py-5 font-sans">
      <p className="!my-0 flex flex-wrap items-baseline justify-between gap-x-4 text-[1.08rem]">
        <strong>
          {number}. {drill.title}
        </strong>
        {score.right > 0 && <span className="text-[0.92rem] text-good">Right {score.right === 1 ? "once" : `${score.right} times`}</span>}
      </p>
      {from}
      <div className="text-[1.05rem] leading-relaxed">
        <Words>{drill.ask(values)}</Words>
      </div>
      <AnswerBox label={`Answer to ${drill.title}`} value={text} unit={drill.unit} onChange={(t) => { setText(t); setResult(undefined); }} onCheck={mark}>
        <button type="button" className="btn min-h-11" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "Hide the solution" : "Solution"}
        </button>
        {more && (
          <button type="button" className="btn min-h-11" onClick={again}>
            New numbers
          </button>
        )}
      </AnswerBox>
      <VerdictLine result={result} />
      {open && (
        <div data-solution className="mt-2 border-l-2 border-line pl-4 text-[1.02rem] leading-relaxed">
          <Words>{drill.why(values, show(answer, drill.digits))}</Words>
          <p className="!my-2">
            <strong>
              Answer: <Rich>{`$${show(answer, drill.digits)}$`}</Rich>
              {drill.unit ? ` ${drill.unit}` : ""}
            </strong>
          </p>
        </div>
      )}
    </li>
  );
}
