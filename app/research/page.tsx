import type { Metadata } from "next";
import Link from "next/link";
import { LessonRoute, routeSize } from "@/components/research/LessonRoute";
import { StagePath } from "@/components/research/StagePath";
import { Page } from "@/components/site/Page";
import { LESSONS } from "@/content/curriculum";
import { LABS_LIST, PAPERS } from "@/content/research";

export const metadata: Metadata = { title: "Research guide" };

export default function ResearchPage() {
  return (
    <Page
      title="From these lessons to two papers"
      intro={
        <p>
          A guide to making both Nifty papers with this site. Each stage tells you what to learn, what to practise on made-up data, and what to do in the project. You write every sentence of the papers and five key functions. That is what makes them yours.
        </p>
      }
    >
      <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
        {([1, 2] as const).map((p) => (
          <section key={p} className="border-t-2 border-ink pt-4">
            <p className="text-ink-2">Paper {p}</p>
            <h2 className="mt-1 text-[1.6rem]">{PAPERS[p].title}</h2>
            <p className="mt-3 font-serif text-[1.15rem] leading-relaxed">{PAPERS[p].question}</p>
            <p className="mt-3 leading-relaxed text-ink-2">{PAPERS[p].status}</p>
          </section>
        ))}
      </div>

      <h2 className="mb-7 mt-16 text-[1.9rem]">The path, in eight stages</h2>
      <StagePath />

      <h2 className="mt-16 text-[1.9rem]">Practise before you touch real data</h2>
      <p className="mt-3 max-w-[42rem] text-[1.06rem] leading-relaxed">Here you control the truth, so you can see whether a method finds it. Everything in the labs is synthetic and says so.</p>
      <ul className="mt-5">
        <li className="border-t border-line py-4">
          <Link href="/research/workshop/" className="text-[1.15rem] font-semibold">
            Function workshop
          </Link>
          <p className="mt-1 leading-relaxed">Write the five functions your papers need. Hidden checks say what is wrong, never how to fix it.</p>
        </li>
        {LABS_LIST.map((l) => (
          <li key={l.slug} className="border-t border-line py-4 last:border-b">
            <Link href={`/research/labs/${l.slug}/`} className="text-[1.15rem] font-semibold">
              {l.title}
            </Link>
            <p className="mt-1 leading-relaxed">{l.line}</p>
          </li>
        ))}
      </ul>

      <h2 className="mt-16 text-[1.9rem]">What to learn, and what it is for</h2>
      <p className="mt-3 max-w-[42rem] text-[1.06rem] leading-relaxed">
        Your papers need {routeSize()} of the {LESSONS.length} lessons, counting the groundwork. The rest can wait. Those already written are marked ready, and the others are planned.
      </p>
      {([1, 2] as const).map((p) => (
        <section key={p} className="mt-9">
          <h3 className="text-[1.4rem]">
            Paper {p}: {PAPERS[p].title}
          </h3>
          <LessonRoute paper={p} />
        </section>
      ))}
    </Page>
  );
}
