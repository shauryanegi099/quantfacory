import type { Metadata } from "next";
import { ExamView } from "@/components/site/ExamView";
import { STAGES } from "@/content/research";

export const metadata: Metadata = { title: "Exam" };

export default function ExamPage() {
  return <ExamView stages={STAGES.map((s, i) => ({ slug: s.slug, name: `Stage ${i + 1}: ${s.title}`, gate: s.gate, tasks: s.tasks.map((t) => t.id), questions: s.professor }))} />;
}
