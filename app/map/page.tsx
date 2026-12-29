import type { Metadata } from "next";
import { CourseMap } from "@/components/site/CourseMap";
import { Page } from "@/components/site/Page";
import { LESSONS } from "@/content/curriculum";

export const metadata: Metadata = { title: "Course map" };

export default function MapPage() {
  const written = LESSONS.filter((l) => l.status !== "planned").length;
  return (
    <Page wide title="Course map" intro={<p>Everything from the first idea in probability to interviews. Each module builds on the ones to its left. {written === 1 ? "One lesson is written" : `${written} lessons are written`} so far, and the rest say so.</p>}>
      <CourseMap />
    </Page>
  );
}
