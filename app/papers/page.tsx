import type { Metadata } from "next";
import Link from "next/link";
import { PaperProgress } from "@/components/practice/PaperProgress";
import { Page } from "@/components/site/Page";
import { ALL_PAPERS } from "@/content/papers";

export const metadata: Metadata = { title: "Exam papers" };

export default function PapersPage() {
  return (
    <Page
      title="Exam papers"
      intro={
        <>
          <p>Real university exams to solve on this page. Write your answers one by one, or paste them all at once. Each is checked, and each has a worked solution.</p>
          <p className="mt-3">
            The exams come from <a href="https://ocw.mit.edu/">MIT OpenCourseWare</a>. The questions are told here in other words, and every paper links to the original and to its official solution.
          </p>
        </>
      }
    >
      <ol>
        {ALL_PAPERS.map((p) => {
          const parts = p.questions.reduce((n, q) => n + q.parts.length, 0);
          return (
            <li key={p.slug} className="border-t border-line py-6 last:border-b">
              <h2 className="text-[1.4rem]">
                <Link href={`/papers/${p.slug}/`}>{p.title}</Link>
              </h2>
              <p className="mt-1 text-ink-2">{p.course}</p>
              <p className="mt-2 leading-relaxed">{p.about}</p>
              <p className="mt-2 text-ink-2">
                {p.questions.length} questions in {parts} parts, {p.minutes} minutes. <PaperProgress slug={p.slug} parts={parts} />
              </p>
            </li>
          );
        })}
      </ol>
      <p className="mt-8 text-[0.95rem] leading-relaxed text-ink-2">
        The exams are © Massachusetts Institute of Technology and their authors, licensed under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>. Changes: questions reworded, solutions rewritten, answers made checkable. These adapted papers are shared under the same licence, for non-commercial use. MIT has not reviewed or endorsed them.
      </p>
    </Page>
  );
}
