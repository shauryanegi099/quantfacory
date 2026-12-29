import type { Metadata } from "next";
import { Page } from "@/components/site/Page";
import { SceneList } from "@/components/site/SceneList";
import { hrefOf, MODULES } from "@/content/curriculum";
import { SCENES } from "@/content/scenes";

export const metadata: Metadata = { title: "Animations" };

export default function ScenesPage() {
  const modules = MODULES.map((m) => ({
    id: m.id,
    title: m.title,
    scenes: m.lessons.flatMap((l) => SCENES.filter((s) => s.lesson === l.id).map((s) => ({ slug: s.slug, title: s.title, line: s.line, lesson: `${l.id} ${l.title}`, href: hrefOf(l.id) }))),
  })).filter((m) => m.scenes.length);
  return (
    <Page title="Animations" intro={<p>Every line on these is computed, never drawn by hand. Each has a story to follow and an explore mode where you hold the controls.</p>}>
      <SceneList modules={modules} />
    </Page>
  );
}
