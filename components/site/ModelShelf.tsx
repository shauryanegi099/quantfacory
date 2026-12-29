"use client";
import Link from "next/link";
import { Rich, Tex } from "@/components/lesson/Rich";
import { hrefOf, lesson, LESSONS } from "@/content/curriculum";
import { STUDY } from "@/content/generated/study";
import type { ModelCard } from "@/lib/lesson-types";
import { useSaved } from "@/lib/storage";
import { LOAD_FAILED, useStudy } from "@/lib/use-study";

const first = LESSONS.find((l) => l.id in STUDY)!;
const PARTS: [string, keyof ModelCard][] = [
  ["The decision", "decision"],
  ["Assumptions", "assumptions"],
  ["How it was checked", "check"],
  ["What matters most", "matters"],
  ["What to trust", "trust"],
  ["What to doubt", "doubt"],
];

export function ModelShelf() {
  const kept = useSaved().models;
  const mine = LESSONS.filter((l) => kept[l.id] && l.id in STUDY).map((l) => l.id);
  const { data, failed } = useStudy(mine);
  if (!mine.length)
    return (
      <p className="glass rounded-xl px-5 py-4 text-[1.05rem] leading-relaxed">
        No model cards yet. Finish the eight-step analysis in a lesson and press <strong>Add to my models</strong>. The first one is in{" "}
        <Link href={`${hrefOf(first.id)}#python-analysis`}>{`${first.id} ${first.title}`}</Link>.
      </p>
    );
  if (failed || !mine.every((id) => data[id])) return <p role="status">{failed ? LOAD_FAILED : "Getting your models."}</p>;
  return mine.map((id) => {
    const m = data[id].model;
    return (
      <article key={id} className="mb-10 glass rounded-2xl px-5 py-6 sm:px-8">
        <h2 className="text-[1.6rem]">{m.title}</h2>
        <p className="mt-1 text-ink-2">
          From <Link href={hrefOf(id)}>{`${id} ${lesson(id).title}`}</Link>, added {new Date(kept[id]).toLocaleDateString(undefined, { dateStyle: "long" })}
        </p>
        <div className="mt-4">
          <Tex display>{m.equation}</Tex>
          <dl className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {PARTS.map(([name, key]) => (
              <div key={key}>
                <dt className="font-semibold">{name}</dt>
                <dd className="mt-1 leading-relaxed text-ink-2">
                  <Rich>{m[key]}</Rich>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </article>
    );
  });
}
