import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { StageTasks } from "@/components/research/StageTasks";
import { Page } from "@/components/site/Page";
import { hrefOf, lesson } from "@/content/curriculum";
import { STAGES } from "@/content/research";

export const dynamicParams = false;
export const generateStaticParams = () => STAGES.map((s) => ({ stage: s.slug }));

type Props = { params: Promise<{ stage: string }> };
const find = (slug: string) => STAGES.find((s) => s.slug === slug) ?? notFound();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: find((await params).stage).title };
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="mb-4 text-[1.6rem]">{title}</h2>
      {children}
    </section>
  );
}

const List = ({ items }: { items: string[] }) => (
  <ul className="list-disc space-y-2.5 pl-5 text-[1.05rem] leading-relaxed marker:text-ink-3">
    {items.map((i) => (
      <li key={i}>{i}</li>
    ))}
  </ul>
);

export default async function StagePage({ params }: Props) {
  const s = find((await params).stage);
  const at = STAGES.indexOf(s);
  const [previous, next] = [STAGES[at - 1], STAGES[at + 1]];
  return (
    <Page
      title={s.title}
      intro={
        <>
          <p className="text-[1rem]">
            <Link href="/research/">Research guide</Link>, stage {at + 1} of {STAGES.length}. {s.weeks}. Ends at {s.gate}.
          </p>
          <p className="mt-4 font-serif text-[1.45rem] italic leading-snug text-ink">{s.settles}</p>
        </>
      }
    >
      <div className="max-w-[42rem] space-y-4 font-serif text-[1.12rem] leading-[1.68]">
        {s.opening.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      <Section title="Learn">
        <ul className="space-y-2 text-[1.05rem]">
          {s.learn.map((id) => (
            <li key={id}>
              <Link href={hrefOf(id)}>
                {id} {lesson(id).title}
              </Link>
              {lesson(id).status === "planned" && <span className="text-ink-3"> (planned)</span>}
            </li>
          ))}
        </ul>
      </Section>

      {s.practise.length > 0 && (
        <Section title="Practise here">
          <ul className="space-y-3 text-[1.05rem]">
            {s.practise.map((p) => (
              <li key={p.name}>
                <Link href={p.href} className="font-semibold">
                  {p.name}
                </Link>
                <span className="block leading-relaxed">{p.why}.</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Do in the project">
        <StageTasks stage={s} />
      </Section>

      {s.outline && (
        <Section title="What each section has to answer">
          <p className="mb-5 max-w-[42rem] leading-relaxed text-ink-2">These are questions, not text to copy. Say each answer aloud first, then write it down.</p>
          <dl>
            {s.outline.map((o) => (
              <div key={o.section} className="grid gap-x-8 gap-y-1.5 border-t border-line py-4 last:border-b sm:grid-cols-[11rem_1fr]">
                <dt className="font-semibold">{o.section}</dt>
                <dd>
                  <ul className="space-y-1.5 leading-relaxed">
                    {o.ask.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      <Section title="What could fool you">
        <List items={s.traps} />
      </Section>

      <Section title="You are finished when">
        <List items={s.doneWhen} />
      </Section>

      <Section title={`Before ${s.gate}: can you answer these?`}>
        <p className="mb-4 max-w-[42rem] leading-relaxed text-ink-2">A sceptical professor would ask them. The real quiz uses different words, so learn the idea and not the sentence.</p>
        <List items={s.professor} />
      </Section>

      <nav aria-label="Stages" className="mt-14 flex flex-wrap justify-between gap-4 border-t border-line pt-6">
        {previous ? <Link href={`/research/${previous.slug}/`}>Previous: {previous.title}</Link> : <span />}
        {next && <Link href={`/research/${next.slug}/`}>Next: {next.title}</Link>}
      </nav>
    </Page>
  );
}
