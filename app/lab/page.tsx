import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/site/Page";
import { TOOLS } from "@/content/labs";
import { LABS_LIST } from "@/content/research";

export const metadata: Metadata = { title: "Lab" };

const Row = ({ href, title, line }: { href: string; title: string; line: string }) => (
  <li className="border-t border-line py-4 last:border-b">
    <Link href={href} className="text-[1.2rem] font-semibold">
      {title}
    </Link>
    <p className="mt-1 leading-relaxed">{line}</p>
  </li>
);

export default function LabPage() {
  return (
    <Page title="Lab" intro={<p>Tools to play with when a lesson leaves you curious. Change one thing at a time, and say what will happen before you look.</p>}>
      <ul>
        {TOOLS.map((t) => (
          <Row key={t.slug} href={`/lab/${t.slug}/`} title={t.title} line={t.line} />
        ))}
      </ul>
      <h2 className="mt-14 text-[1.7rem]">Made for your papers</h2>
      <ul className="mt-5">
        {LABS_LIST.map((l) => (
          <Row key={l.slug} href={`/research/labs/${l.slug}/`} title={l.title} line={l.line} />
        ))}
      </ul>
    </Page>
  );
}
