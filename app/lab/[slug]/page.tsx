import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { BlankNotebook } from "@/components/lab/BlankNotebook";
import { HedgeGame } from "@/components/lab/HedgeGame";
import { PathsLab } from "@/components/lab/PathsLab";
import { PortfolioLab } from "@/components/lab/PortfolioLab";
import { PricerLab } from "@/components/lab/PricerLab";
import { SurfaceLab } from "@/components/lab/SurfaceLab";
import { Page } from "@/components/site/Page";
import { hrefOf, lesson } from "@/content/curriculum";
import { TOOLS, type ToolSlug } from "@/content/labs";

const VIEWS: Record<ToolSlug, ReactNode> = {
  "option-pricer": <PricerLab />,
  paths: <PathsLab />,
  "volatility-surface": <SurfaceLab />,
  "hedging-game": <HedgeGame />,
  portfolio: <PortfolioLab />,
  notebook: <BlankNotebook />,
};

export const dynamicParams = false;
export const generateStaticParams = () => TOOLS.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => TOOLS.find((t) => t.slug === slug) ?? notFound();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: find((await params).slug).title };
}

export default async function ToolPage({ params }: Props) {
  const tool = find((await params).slug);
  return (
    <Page wide title={tool.title} intro={<p>{tool.about}</p>}>
      {VIEWS[tool.slug]}
      <p className="mt-8 text-[1.02rem] text-ink-2">The ideas behind it:</p>
      <ul className="mt-2 grid gap-x-8 gap-y-1 text-[1.02rem] sm:grid-cols-2">
        {tool.lessons.map((id) => {
          const l = lesson(id);
          return (
            <li key={id}>
              {l.status === "planned" ? (
                <span className="text-ink-2">
                  {id} {l.title}, not written yet
                </span>
              ) : (
                <Link href={hrefOf(id)}>
                  {id} {l.title}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </Page>
  );
}
