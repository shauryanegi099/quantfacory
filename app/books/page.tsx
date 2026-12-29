import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/site/Page";
import { BOOKS, READING } from "@/content/books";
import { hrefOf, MODULES } from "@/content/curriculum";

export const metadata: Metadata = { title: "Books" };

const LEVELS = ["start here", "goes deeper"] as const;

export default function BooksPage() {
  const free = Object.values(BOOKS).filter((b) => b.free).length;
  return (
    <Page
      title="Books"
      intro={
        <p>
          The lessons stand on their own. When you want a second voice, or every detail of a proof, these are the books to open beside each module. {free} of the {Object.keys(BOOKS).length} can be read free of charge, from the author or the publisher.
        </p>
      }
    >
      <nav aria-label="Modules" className="flex flex-wrap gap-x-1 gap-y-2">
        {MODULES.map((m) => (
          <a key={m.id} href={`#module-${m.id}`} aria-label={`Module ${m.id}: ${m.title}`} title={m.title} className="btn !min-w-11 justify-center px-3 tabular-nums">
            {m.id}
          </a>
        ))}
      </nav>
      {MODULES.map((m) => (
        <section key={m.id} id={`module-${m.id}`} aria-labelledby={`books-${m.id}`} className="mt-12 scroll-mt-28 border-t border-line pt-6">
          <h2 id={`books-${m.id}`} className="text-[1.5rem]">
            <Link href={hrefOf(m.lessons[0].id)} className="no-underline hover:underline">
              <span className="text-ink-3">{m.id}</span> {m.title}
            </Link>
          </h2>
          <ul className="mt-4 grid gap-6">
            {LEVELS.flatMap((level) => READING[m.id].filter((r) => r.level === level)).map((r) => {
              const b = BOOKS[r.book];
              return (
                <li key={r.book} className="grid gap-x-6 gap-y-1 sm:grid-cols-[7rem_minmax(0,1fr)]">
                  <span className="pt-0.5 text-[0.95rem] text-ink-2">{r.level === "start here" ? "Start here" : "Goes deeper"}</span>
                  <div>
                    <p className="font-serif text-[1.15rem] leading-snug">
                      <a href={b.page}>{b.title}</a>
                    </p>
                    <p className="mt-0.5 text-[0.95rem] text-ink-2">
                      {b.authors}. {b.publisher}
                      {b.edition ? `, ${b.edition}` : ""}, {b.year}.{" "}
                      {b.free && <a href={b.free}>Read it free</a>}
                    </p>
                    <p className="mt-2 leading-relaxed">{r.use}</p>
                    {r.where && <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-2">Look at: {r.where}.</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </Page>
  );
}
