import type { Metadata } from "next";
import { Page } from "@/components/site/Page";
import { SearchList } from "@/components/site/SearchList";
import { hrefOf, lesson } from "@/content/curriculum";
import { GLOSSARY } from "@/content/glossary";

export const metadata: Metadata = { title: "Glossary" };

export default function GlossaryPage() {
  return (
    <Page title="Glossary" intro={<p>Plain meanings. Inside a lesson, point at a dotted word to see the same note.</p>}>
      <SearchList
        label="Search the glossary"
        items={[...GLOSSARY]
          .sort((a, b) => a.term.localeCompare(b.term))
          .map((g) => ({
            key: g.id,
            search: `${g.term} ${g.meaning}`,
            title: g.term,
            body: <p>{g.meaning}</p>,
            href: g.lesson && hrefOf(g.lesson),
            link: g.lesson && `${g.lesson} ${lesson(g.lesson).title}`,
          }))}
      />
    </Page>
  );
}
