import type { Metadata } from "next";
import { Tex } from "@/components/lesson/Rich";
import { Page } from "@/components/site/Page";
import { SearchList } from "@/components/site/SearchList";
import { hrefOf, lesson } from "@/content/curriculum";
import { FORMULAS } from "@/content/formulas";

export const metadata: Metadata = { title: "Formulas" };

export default function FormulasPage() {
  return (
    <Page title="Formulas" intro={<p>Each one links to its lesson. The sheet grows as lessons are written.</p>}>
      <SearchList
        label="Search formulas"
        items={FORMULAS.map((f) => ({
          key: f.name,
          search: `${f.name} ${f.says}`,
          title: f.name,
          body: (
            <>
              <Tex display>{f.tex}</Tex>
              <p>{f.says}</p>
            </>
          ),
          href: hrefOf(f.lesson),
          link: `${f.lesson} ${lesson(f.lesson).title}`,
        }))}
      />
    </Page>
  );
}
