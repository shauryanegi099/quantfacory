"use client";
import Link from "next/link";
import { useState } from "react";
import { hrefOf, lesson, MODULES } from "@/content/curriculum";
import { loadModule } from "@/content/drills";
import type { Drill } from "@/lib/drill";
import { shuffle } from "@/lib/exam";
import { createRng } from "@/lib/quant/rng";
import { useSaved } from "@/lib/storage";
import { LOAD_FAILED } from "@/lib/use-study";
import { DrillCard } from "./DrillCard";

const SET = 10;
type Picked = { lesson: string; at: number; drill: Drill };

/** Ten questions from all lessons of a module, in random order. The ones not yet solved come first. */
export function QuestionSets() {
  const solved = useSaved().drills;
  const [module, setModule] = useState(2);
  const [set, setSet] = useState<{ key: number; questions: Picked[] }>();
  const [failed, setFailed] = useState(false);

  async function begin() {
    setFailed(false);
    try {
      const all = Object.entries(await loadModule(module)).flatMap(([id, drills]) => drills.map((drill, at) => ({ lesson: id, at, drill })));
      const mixed = shuffle(all, createRng(Math.floor(Math.random() * 2 ** 31)));
      const open = (q: Picked) => (solved[`${q.lesson}/${q.at}`]?.right ? 1 : 0);
      setSet({ key: (set?.key ?? 0) + 1, questions: mixed.sort((a, b) => open(a) - open(b)).slice(0, SET) });
    } catch {
      setFailed(true);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-end gap-4">
        <label className="text-[0.95rem] text-ink-2">
          Module
          <select className="field mt-1.5 block max-w-[19rem] text-ink" value={module} onChange={(e) => setModule(Number(e.target.value))}>
            {MODULES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.id} {m.title}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="btn btn-main min-h-12 px-6" onClick={begin}>
          {set ? "Ten other questions" : "Give me ten questions"}
        </button>
      </div>
      {failed && (
        <p role="status" className="mt-5 text-bad">
          {LOAD_FAILED}
        </p>
      )}
      {set && (
        <ol key={set.key} className="mt-9">
          {set.questions.map((q, i) => (
            <DrillCard
              key={`${q.lesson}/${q.at}`}
              drill={q.drill}
              id={`${q.lesson}/${q.at}`}
              at={q.at}
              number={i + 1}
              from={
                <p className="text-[0.94rem] text-ink-2">
                  From <Link href={hrefOf(q.lesson)}>{q.lesson} {lesson(q.lesson).title}</Link>
                </p>
              }
            />
          ))}
        </ol>
      )}
    </>
  );
}
