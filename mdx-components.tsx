import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { CodeBlock } from "@/components/lesson/CodeBlock";
import { EquationCode } from "@/components/lesson/EquationCode";
import { InYourPapers } from "@/components/lesson/InYourPapers";
import { DownloadNotebook, FinishLesson as End, SaveModel } from "@/components/lesson/LessonTools";
import { Notebook } from "@/components/lesson/Notebook";
import * as Parts from "@/components/lesson/Parts";
import { ProgramView } from "@/components/lesson/ProgramView";
import { Quiz } from "@/components/lesson/Quiz";
import { Look, OnScreen } from "@/components/lesson/Split";
import { TermNote } from "@/components/lesson/Term";
import { UploadPrices } from "@/components/lesson/UploadPrices";
import { Drills } from "@/components/practice/Drills";
import { PythonCell } from "@/components/python/PythonCell";
import { HistoryDial } from "@/components/scenes/HistoryDial";
import { MissDial } from "@/components/scenes/MissDial";
import { PriceDial } from "@/components/scenes/PriceDial";
import { SceneBySlug } from "@/components/scenes/SceneBySlug";
import { term } from "@/content/glossary";
import { PROJECTS } from "@/content/projects";
import { SCENES } from "@/content/scenes";

/** Only what the page needs of the projects that build on this lesson. Their code stays on the server. */
const FinishLesson = ({ id, cardIds }: { id: string; cardIds: string[] }) => <End id={id} cardIds={cardIds} projects={PROJECTS.filter((p) => p.needs.includes(id)).map(({ slug, title, needs }) => ({ slug, title, needs }))} />;

function Term({ id, children }: { id: string; children: ReactNode }) {
  return <TermNote definition={term(id).meaning}>{children}</TermNote>;
}

/** Tools go on the screen of the split lesson, each under a name of its own. */
const Scene = ({ slug }: ComponentProps<typeof SceneBySlug>) => (
  <OnScreen id={slug} name={SCENES.find((s) => s.slug === slug)?.title ?? slug}>
    <SceneBySlug slug={slug} />
  </OnScreen>
);
const Cell = (props: ComponentProps<typeof PythonCell>) => (
  <OnScreen id={props.cell.id} name={`Python: ${props.cell.title}`}>
    <PythonCell {...props} />
  </OnScreen>
);
const Listing = (props: ComponentProps<typeof ProgramView>) => (
  <OnScreen id={props.program.id} name={`C++: ${props.program.title}`}>
    <ProgramView {...props} />
  </OnScreen>
);
const Formula = (props: ComponentProps<typeof EquationCode>) => (
  <OnScreen id="formula-and-code" name="The formula and the code">
    <EquationCode {...props} />
  </OnScreen>
);
function onScreen(id: string, name: string, Tool: React.ComponentType) {
  const Shown = () => (
    <OnScreen id={id} name={name}>
      <Tool />
    </OnScreen>
  );
  Shown.displayName = `OnScreen(${id})`;
  return Shown;
}

const components: MDXComponents = {
  ...Parts,
  a: ({ href = "", ...rest }: ComponentProps<"a">) => (href.startsWith("/") ? <Link href={href} {...rest} /> : <a href={href} {...rest} />),
  table: (props: ComponentProps<"table">) => (
    <div className="table-box">
      <table {...props} />
    </div>
  ),
  CodeBlock,
  DownloadNotebook,
  Drills,
  EquationCode: Formula,
  FinishLesson,
  HistoryDial: onScreen("history", "What a longer history buys", HistoryDial),
  InYourPapers,
  Look,
  MissDial: onScreen("miss", "The chance of a large miss", MissDial),
  Notebook: ({ lesson }: { lesson: string }) => (
    <OnScreen id="notebook" name="Your notes">
      <Notebook lesson={lesson} />
    </OnScreen>
  ),
  Program: Listing,
  PriceDial: onScreen("desks", "Thirty desks price the same call", PriceDial),
  PythonCell: Cell,
  Quiz,
  SaveModel,
  SceneBySlug: Scene,
  Term,
  UploadPrices,
};

export const useMDXComponents = (): MDXComponents => components;
