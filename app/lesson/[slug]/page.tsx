import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChapterBar } from "@/components/lesson/ChapterBar";
import { Remember } from "@/components/lesson/LessonTools";
import { partId } from "@/components/lesson/Parts";
import { OpeningShot } from "@/components/lesson/OpeningShot";
import { SplitLesson } from "@/components/lesson/Split";
import { OpenLesson, StartButton } from "@/components/lesson/StartButton";
import { SceneBySlug } from "@/components/scenes/SceneBySlug";
import { hrefOf, idOf, leadsTo, LESSONS, MODULES, slugOf, type Lesson } from "@/content/curriculum";
import { papersFor } from "@/content/research";
import { SCENES } from "@/content/scenes";
import { chaptersOf } from "@/lib/chapters";
import { posterOf } from "@/lib/engine/posters";

export const dynamicParams = false;
export const generateStaticParams = () => LESSONS.map((l) => ({ slug: slugOf(l.id) }));

type Props = { params: Promise<{ slug: string }> };

const find = (slug: string) => LESSONS.find((l) => l.id === idOf(slug)) ?? notFound();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = find((await params).slug);
  return { title: `${l.id} ${l.title}` };
}

function Links({ title, lessons }: { title: string; lessons: Lesson[] }) {
  if (!lessons.length) return null;
  return (
    <div>
      <h2 className="font-sans text-[1rem] font-semibold tracking-normal">{title}</h2>
      <ul className="mt-2 space-y-1.5">
        {lessons.map((l) => (
          <li key={l.id}>
            <Link href={hrefOf(l.id)}>
              {l.id} {l.title}
            </Link>
            {l.status === "planned" && <span className="text-ink-3"> (planned)</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function LessonPage({ params }: Props) {
  const { slug } = await params;
  const l = find(slug);
  const at = LESSONS.indexOf(l);
  const before = LESSONS.filter((x) => l.prereqs.includes(x.id));
  const written = l.status !== "planned";
  const Content = written ? (await import(`@/content/lessons/${slug}/lesson.mdx`)).default : null;
  const scene = SCENES.find((s) => s.lesson === l.id);
  const papers = papersFor(l.id);

  const above = (
    <>
      <p>
        <Link href={`/map/#module-${l.module}`}>{MODULES[l.module].title}</Link>, lesson {l.id}, about {l.minutes} minutes
        {l.status === "draft" && <strong className="ml-2 text-ink">Draft, still being checked</strong>}
      </p>
      {papers.length > 0 && (
        <p>
          On the route to {papers.map((p) => `Paper ${p}`).join(" and ")}. <Link href="/research/">See why</Link>
        </p>
      )}
    </>
  );

  if (!Content)
    return (
      <>
        <OpeningShot title={l.title} above={above} poster={posterOf(l.module)} seed={at + 1} />
        <div className="mx-auto max-w-4xl px-4 pb-28 pt-10 sm:px-6">
          <p className="text-[1.15rem] leading-relaxed">
            <strong>Planned.</strong> This lesson has not been written yet.{scene ? " Its animation is finished, and you can use it now." : ""}
          </p>
          {scene && <SceneBySlug slug={scene.slug} />}
          <div className="mt-10 grid gap-10 sm:grid-cols-2">
            <Links title="It builds on" lessons={before} />
            <Links title="It leads to" lessons={leadsTo(l.id)} />
          </div>
          <OpenLesson />
        </div>
      </>
    );

  const chapters = chaptersOf(slug);
  return (
    <>
      <Remember id={l.id} />
      <OpeningShot tall title={l.title} above={above} poster={posterOf(l.module)} seed={at + 1}>
        <StartButton id={l.id} first={chapters[0].id} quiz={partId("QuickQuiz")} />
      </OpeningShot>
      <SplitLesson>
        <article className="prose @container">
          <Content />
        </article>
        <div className="mx-auto mt-12 grid max-w-[39rem] gap-8 sm:grid-cols-2">
          <Links title="It builds on" lessons={before} />
          <Links title="It leads to" lessons={leadsTo(l.id)} />
        </div>
        <ChapterBar id={l.id} chapters={chapters} />
      </SplitLesson>
    </>
  );
}
