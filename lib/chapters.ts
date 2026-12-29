import { readFileSync } from "node:fs";
import path from "node:path";
import { partId } from "@/components/lesson/Parts";
import { LESSON_PARTS } from "./lesson-types";

/** The parts of a lesson and their titles, read from its text while the site is built. */
export function chaptersOf(slug: string): { id: string; title: string }[] {
  const text = readFileSync(path.join(process.cwd(), "content/lessons", slug, "lesson.mdx"), "utf8");
  return LESSON_PARTS.map((kind) => ({ id: partId(kind), title: kind === "Question" ? "The question" : (new RegExp(`^<${kind} title="([^"]+)"`, "m").exec(text)?.[1] ?? kind) }));
}
