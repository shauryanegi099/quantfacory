"use client";
import Link from "next/link";
import { PythonCell } from "@/components/python/PythonCell";
import { EXERCISES, exercise, type Exercise } from "@/content/workshop";
import { hrefOf, lesson } from "@/content/curriculum";
import { download } from "@/lib/python/notebook";
import { useSaved } from "@/lib/storage";

const passKey = (e: Exercise) => `site-${e.key}`;

function One({ e }: { e: Exercise }) {
  const saved = useSaved();
  const passed = saved.research[passKey(e)] !== undefined;
  const missing = e.needs.map(exercise).filter((n) => !saved.research[passKey(n)]);
  return (
    <section id={e.key} className="border-t border-line py-10">
      <div className="flex flex-wrap items-baseline gap-x-4">
        <h2 className="font-mono text-[1.35rem] font-semibold tracking-tight">{e.name}</h2>
        <span className="text-ink-2">{passed ? "Passed here" : "Not passed yet"}</span>
      </div>
      <p className="mt-2 text-[1.1rem]">{e.asks}</p>
      <p className="mt-4 font-semibold">Answer on paper first</p>
      <ol className="mt-1.5 list-decimal space-y-1.5 pl-5 leading-relaxed">
        {e.think.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ol>
      <p className="mt-4 text-ink-2">
        Lessons:{" "}
        {e.lessons.map((id, i) => (
          <span key={id}>
            {i > 0 && ", "}
            <Link href={hrefOf(id)}>
              {id} {lesson(id).title}
            </Link>
            {lesson(id).status === "planned" && " (planned)"}
          </span>
        ))}
      </p>
      {missing.length > 0 && (
        <p className="mt-4 glass rounded-xl px-4 py-3">
          Write <a href={`#${missing[0].key}`}>{missing[0].name}</a> first. This one uses it.
        </p>
      )}
      <PythonCell cell={e.cell} before={e.needs.map((n) => exercise(n).cell)} passKey={passKey(e)} passText="Every check passes." />
      {passed && (
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" className="btn" onClick={() => download(e.file, saved.code[e.cell.id] ?? e.cell.code, "text/x-python")}>
            Save as {e.file}
          </button>
          <p className="max-w-[34rem] leading-relaxed text-ink-2">
            Move your function into <code className="font-mono text-[0.92em]">src/{e.file}</code> in the project{e.file === "models.py" ? ", in place of the empty one, because that file holds other functions too" : ""}. Then run{" "}
            <code className="font-mono text-[0.92em]">make test</code> there.
          </p>
        </div>
      )}
    </section>
  );
}

export function Workshop() {
  return EXERCISES.map((e) => <One key={e.key} e={e} />);
}
