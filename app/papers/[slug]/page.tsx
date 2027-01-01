import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Rich } from "@/components/lesson/Rich";
import { PaperView } from "@/components/practice/PaperView";
import { Words } from "@/components/practice/Words";
import { Page } from "@/components/site/Page";
import { hrefOf, lesson } from "@/content/curriculum";
import { ALL_PAPERS } from "@/content/papers";

export const dynamicParams = false;
export const generateStaticParams = () => ALL_PAPERS.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => ALL_PAPERS.find((p) => p.slug === slug) ?? notFound();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = find((await params).slug);
  return { title: `${p.title}, ${p.course}` };
}

export default async function PaperPage({ params }: Props) {
  const p = find((await params).slug);
  return (
    <Page
      title={p.title}
      intro={
        <>
          <p>{p.course}</p>
          <p className="mt-3">{p.about}</p>
          <p className="mt-3">
            <a href={p.original}>Original paper</a>, <a href={p.official}>official solution</a>, <Link href="/papers/">all papers</Link>
          </p>
          {p.note && (
            <p className="mt-3 text-ink">
              <Rich>{p.note}</Rich>
            </p>
          )}
          <p className="mt-3">
            Write numbers or calculations: <code>1 - 2/e</code>, <code>C(10,3)</code>, <code>sqrt(2)</code>, <code>5!</code>, <code>ln(2)</code>, <code>Phi(-1.25)</code> for the normal distribution function.
          </p>
        </>
      }
    >
      <PaperView
        slug={p.slug}
        minutes={p.minutes}
        questions={p.questions.map((q) => ({
          title: q.title,
          points: q.points,
          given: q.given && <Words>{q.given}</Words>,
          lessons: q.lessons.map((id) => ({ id, title: lesson(id).title, href: hrefOf(id) })),
          parts: q.parts.map((x) => ({
            id: x.id,
            answer: x.answer,
            ask: <Words>{x.ask}</Words>,
            options: x.answer.kind === "choice" ? x.answer.options.map((o) => <Rich key={o}>{o}</Rich>) : undefined,
            marks: x.answer.kind === "own" ? x.answer.marks.map((m) => <Rich key={m}>{m}</Rich>) : undefined,
            hint: x.hint && <Words>{x.hint}</Words>,
            solution: <Words>{x.solution}</Words>,
          })),
        }))}
      />
      <p className="mt-12 text-[0.95rem] leading-relaxed text-ink-2">
        Adapted from {p.course}, MIT OpenCourseWare, © Massachusetts Institute of Technology, <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>. Questions reworded, solutions rewritten, answers made checkable. Shared under the same licence. Not reviewed or endorsed by MIT.
      </p>
    </Page>
  );
}
