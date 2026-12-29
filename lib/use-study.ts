"use client";
import { useEffect, useState } from "react";
import { STUDY } from "@/content/generated/study";
import type { LessonData } from "./lesson-types";

/** "2.13/quiz-1" belongs to lesson "2.13". */
export const lessonOf = (id: string) => id.split("/")[0];

export async function loadStudy(ids: readonly string[]): Promise<Record<string, LessonData>> {
  const wanted = [...new Set(ids)].filter((id) => id in STUDY);
  return Object.fromEntries(await Promise.all(wanted.map(async (id) => [id, (await STUDY[id]()).data] as const)));
}

/** Quizzes, cards and models of some lessons. Each lesson is fetched once, when a page first needs it. */
export function useStudy(ids: readonly string[]): { data: Record<string, LessonData>; failed: boolean } {
  const [data, setData] = useState<Record<string, LessonData>>({});
  const [failed, setFailed] = useState(false);
  const missing = [...new Set(ids)].filter((id) => id in STUDY && !(id in data)).join(" ");
  useEffect(() => {
    if (!missing) return;
    let here = true;
    loadStudy(missing.split(" ")).then(
      (more) => here && setData((old) => ({ ...old, ...more })),
      () => here && setFailed(true),
    );
    return () => {
      here = false;
    };
  }, [missing]);
  return { data, failed };
}

export const LOAD_FAILED = "This did not load. Check your connection, then reload the page.";
