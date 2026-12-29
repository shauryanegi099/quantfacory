import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { DecayLab } from "@/components/research/DecayLab";
import { ReformLab } from "@/components/research/ReformLab";
import { SmileLab } from "@/components/research/SmileLab";
import { Page } from "@/components/site/Page";
import { LABS_LIST } from "@/content/research";

type Slug = (typeof LABS_LIST)[number]["slug"];

const LABS: Record<Slug, { about: string[]; lab: ReactNode }> = {
  smile: {
    about: [
      "A smile is implied volatility plotted against strike. Black-Scholes says that it is a flat line. Real smiles are not flat, and two very different stories can bend them: sudden jumps, or volatility that is itself random.",
      "Paper 1 measures three things about a smile. Level is its height at the forward. Skew is how much more low strikes cost than high ones. Curvature is how much both ends rise above the middle.",
    ],
    lab: <SmileLab />,
  },
  decay: {
    about: [
      "Take a put some way below the forward and let expiry approach. In a market with crashes, a crash can happen on any day, so the price falls in step with the days left: half the time, half the price. Without jumps, the market has to walk there, and in a short time it cannot. The price falls far faster.",
      "Carr and Wu plot the log of price over time against the log of time. Going towards expiry on the left, jumps make the line go flat and diffusion makes it dive.",
    ],
    lab: <DecayLab />,
  },
  "reform-test": {
    about: [
      "Paper 1 subtracts Nifty's smile from Bank Nifty's every day, then asks whether the average gap changed at the reform. The difficulty is that a gap wanders. If today's is high, tomorrow's probably is too, so a hundred days hold far fewer than a hundred facts.",
      "Here you decide what truly happened, and then see whether the test finds out.",
    ],
    lab: <ReformLab />,
  },
};

export const dynamicParams = false;
export const generateStaticParams = () => LABS_LIST.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => LABS_LIST.find((l) => l.slug === slug) ?? notFound();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: find((await params).slug).title };
}

export default async function LabPage({ params }: Props) {
  const l = find((await params).slug);
  const { about, lab } = LABS[l.slug];
  return (
    <Page
      wide
      title={l.title}
      intro={
        <>
          <p className="text-[1rem]">
            <Link href="/research/">Research guide</Link>
          </p>
          {about.map((p) => (
            <p key={p} className="mt-3">
              {p}
            </p>
          ))}
        </>
      }
    >
      {lab}
    </Page>
  );
}
