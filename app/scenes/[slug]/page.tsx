import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SceneBySlug } from "@/components/scenes/SceneBySlug";
import { hrefOf, lesson } from "@/content/curriculum";
import { SCENES } from "@/content/scenes";

export const dynamicParams = false;
export const generateStaticParams = () => SCENES.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => SCENES.find((s) => s.slug === slug) ?? notFound();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: find((await params).slug).title };
}

export default async function ScenePage({ params }: Props) {
  const scene = find((await params).slug);
  const l = lesson(scene.lesson);
  return (
    <>
      {/* On a wide window the animation has the whole screen to itself. */}
      <div data-pane className="mx-3 mt-3 sm:mx-4 split:h-[calc(100dvh-9.5rem)] split:min-h-[38rem] split:overflow-hidden split:rounded-[20px] split:border split:border-line split:bg-sheet">
        <div data-holder data-on>
          <SceneBySlug slug={scene.slug} />
        </div>
      </div>
      <div className="mx-auto max-w-4xl px-4 pb-28 pt-8 text-[1.05rem] leading-relaxed sm:px-6 split:pt-14">
        <h1 className="text-[2.1rem] sm:text-[3rem]">{scene.title}</h1>
        <p className="mb-6 mt-4 text-[1.15rem] text-ink-2">{scene.line}</p>
        <p>
          For lesson{" "}
          <Link href={hrefOf(l.id)}>
            {l.id} {l.title}
          </Link>
          {l.status === "planned" && ", which is planned"}. <Link href="/scenes/">All animations</Link>
        </p>
      </div>
    </>
  );
}
