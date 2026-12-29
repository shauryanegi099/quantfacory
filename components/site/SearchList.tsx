"use client";
import Link from "next/link";
import { useId, useState, type ReactNode } from "react";

interface Item {
  key: string;
  search: string;
  title: string;
  body: ReactNode;
  href?: string;
  link?: string;
}

export function SearchList({ label, items }: { label: string; items: Item[] }) {
  const [query, setQuery] = useState("");
  const id = useId();
  const q = query.trim().toLowerCase();
  const found = items.filter((i) => i.search.toLowerCase().includes(q));
  return (
    <>
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        {label}
      </label>
      <input id={id} type="search" value={query} onChange={(e) => setQuery(e.target.value)} className="field w-full max-w-md text-[1.05rem]" />
      <p role="status" className="mb-6 mt-2 text-ink-2">
        {found.length === 0 ? `Nothing matches "${query}". Try a shorter word.` : `${found.length} of ${items.length}`}
      </p>
      <ul>
        {found.map((i) => (
          <li key={i.key} className="border-t border-line py-5">
            <h2 className="font-sans text-[1.12rem] font-semibold tracking-normal">{i.title}</h2>
            <div className="mt-1.5 max-w-[44rem] text-[1.05rem] leading-relaxed">{i.body}</div>
            {i.href && (
              <p className="mt-1.5 text-[0.96rem]">
                <Link href={i.href}>{i.link}</Link>
              </p>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
