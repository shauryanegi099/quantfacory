import type { Metadata } from "next";
import Link from "next/link";
import { ProjectProgress } from "@/components/projects/ProjectProgress";
import { Page } from "@/components/site/Page";
import { PROJECTS } from "@/content/projects";
import { passKey } from "@/lib/projects";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  return (
    <Page title="Projects" intro={<p>Longer pieces of work, each built around one question. You write the code in steps, and hidden checks say what is wrong. At the end you mark your own work with a guide. All data are synthetic, so a true answer exists and can be found.</p>}>
      <ol>
        {PROJECTS.map((p) => (
          <li key={p.slug} className="grid gap-x-6 border-t border-line py-6 last:border-b sm:grid-cols-[2.5rem_minmax(0,1fr)]">
            <span className="font-title text-[1.6rem] font-semibold leading-tight text-ink-3" aria-hidden>
              {p.letter}
            </span>
            <div>
              <h2 className="text-[1.45rem]">
                <Link href={`/projects/${p.slug}/`}>{p.title}</Link>
              </h2>
              <p className="mt-2 font-serif text-[1.12rem] leading-relaxed">{p.question}</p>
              <p className="mt-2 text-ink-2">
                {p.milestones.length} milestones, about {p.hours}. <ProjectProgress keys={p.milestones.map((m) => passKey(p, m))} />
              </p>
            </div>
          </li>
        ))}
      </ol>
    </Page>
  );
}
