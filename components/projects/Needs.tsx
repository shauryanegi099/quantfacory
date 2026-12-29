"use client";
import Link from "next/link";
import { useSaved } from "@/lib/storage";

/** The lessons a project builds on, and which of them are finished. */
export function Needs({ lessons }: { lessons: { id: string; title: string; href: string }[] }) {
  const { done } = useSaved();
  return (
    <ul className="!list-none !pl-0 font-sans text-[1.02rem]">
      {lessons.map(({ id, title, href }) => (
        <li key={id}>
          <Link href={href}>
            {id} {title}
          </Link>
          {done[id] !== undefined && <span className="ml-2 text-ink-2">finished</span>}
        </li>
      ))}
    </ul>
  );
}
