import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Rich } from "@/components/lesson/Rich";
import { Marking } from "@/components/projects/Marking";
import { Needs } from "@/components/projects/Needs";
import { ReferenceSolution } from "@/components/projects/ReferenceSolution";
import { PythonCell } from "@/components/python/PythonCell";
import { Page } from "@/components/site/Page";
import { hrefOf, lesson } from "@/content/curriculum";
import { PROJECTS } from "@/content/projects";
import { passKey } from "@/lib/projects";

export const dynamicParams = false;
export const generateStaticParams = () => PROJECTS.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => PROJECTS.find((p) => p.slug === slug) ?? notFound();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: find((await params).slug).title };
}

const Text = ({ of }: { of: string[] }) => of.map((t) => <p key={t}><Rich>{t}</Rich></p>);

export default async function ProjectPage({ params }: Props) {
  const p = find((await params).slug);
  const cells = [p.data.cell, ...p.milestones.map((m) => m.cell)];
  return (
    <Page
      title={p.title}
      intro={
        <>
          <p className="font-serif text-[1.35rem] italic leading-snug text-ink">{p.question}</p>
          <p className="mt-4">
            {p.milestones.length} milestones, about {p.hours}. Your code is kept in this browser.
          </p>
        </>
      }
    >
      <div className="prose [&>*]:!mx-0 [&>*]:!max-w-none">
        <Text of={p.about} />
        <h2 className="!mt-10 text-[1.6rem]">Before you begin</h2>
        <Needs lessons={p.needs.map((id) => ({ id, title: lesson(id).title, href: hrefOf(id) }))} />
        <h2 className="!mt-12 text-[1.6rem]">The data</h2>
        <Text of={p.data.intro} />
        <PythonCell cell={p.data.cell} />
        {p.milestones.map((m, i) => (
          <section key={m.cell.id} id={`milestone-${i + 1}`} className="[&>*]:!mx-0 [&>*]:!max-w-none">
            <h2 className="!mt-14 text-[1.6rem]">
              <span className="text-ink-3">{i + 1}.</span> {m.title}
            </h2>
            <Text of={m.task} />
            <PythonCell cell={m.cell} before={cells.slice(0, i + 1)} passKey={passKey(p, m)} passText="This milestone is done." />
            <div className="font-sans text-[1rem]">
              <ReferenceSolution cell={m.cell}>
                <Text of={m.comment} />
              </ReferenceSolution>
            </div>
          </section>
        ))}
        <h2 className="!mt-16 text-[1.6rem]">Write it up</h2>
        <p>Two pages, in your own words, for somebody who has not seen your code. Answer these questions, in any order.</p>
        <ul>
          {p.report.map((q) => (
            <li key={q}>
              <Rich>{q}</Rich>
            </li>
          ))}
        </ul>
        <h2 className="!mt-16 text-[1.6rem]">Mark your own work</h2>
        <p>Wait a day, then read your pages as if a stranger had written them.</p>
      </div>
      <div className="mt-6">
        <Marking slug={p.slug} criteria={p.marking} />
      </div>
      <p className="mt-10">
        <Link href="/projects/">All projects</Link>
      </p>
    </Page>
  );
}
