"use client";
import Link from "next/link";
import { useId, useState } from "react";

interface Item {
  slug: string;
  title: string;
  line: string;
  lesson: string;
  href: string;
}

/** All animations, under the module they belong to, with a filter. */
export function SceneList({ modules }: { modules: { id: number; title: string; scenes: Item[] }[] }) {
  const [query, setQuery] = useState("");
  const id = useId();
  const q = query.trim().toLowerCase();
  const shown = modules.map((m) => ({ ...m, scenes: m.scenes.filter((s) => `${s.title} ${s.line} ${s.lesson} ${m.title}`.toLowerCase().includes(q)) })).filter((m) => m.scenes.length);
  const count = shown.reduce((n, m) => n + m.scenes.length, 0);
  return (
    <>
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        Find an animation
      </label>
      <input id={id} type="search" value={query} onChange={(e) => setQuery(e.target.value)} className="field w-full max-w-md text-[1.05rem]" />
      <p role="status" className="mt-2 text-ink-2">
        {count === 0 ? `Nothing matches "${query}". Try a shorter word.` : `${count} of ${modules.reduce((n, m) => n + m.scenes.length, 0)}`}
      </p>
      {shown.map((m) => (
        <section key={m.id} className="mt-12">
          <h2 className="text-[1.7rem]">{m.title}</h2>
          <ul className="mt-4 grid gap-x-10 sm:grid-cols-2">
            {m.scenes.map((s) => (
              <li key={s.slug} className="border-t border-line py-4">
                <h3 className="font-sans text-[1.12rem] font-semibold tracking-normal">
                  <Link href={`/scenes/${s.slug}/`}>{s.title}</Link>
                </h3>
                <p className="mt-1 leading-relaxed">{s.line}</p>
                <p className="mt-1 text-[0.94rem] text-ink-2">
                  Lesson <Link href={s.href}>{s.lesson}</Link>
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
