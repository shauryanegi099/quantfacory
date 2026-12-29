/** Dates for the lessons ahead. The plan always starts today, so falling behind moves the dates and nothing else. */
import type { Lesson } from "@/content/curriculum";
import { ROUTES } from "@/lib/route";
import type { Saved } from "@/lib/storage";

export interface Dated {
  lesson: Lesson;
  on: Date;
}

/** The lessons of the route that are not finished, with the minutes that are still to do. */
export function remaining(s: Pick<Saved, "done" | "place" | "route" | "last">): Lesson[] {
  return ROUTES[s.route].lessons.filter((l) => !s.done[l.id]).map((l) => ({ ...l, minutes: l.minutes * (1 - Math.min(s.place[l.id]?.share ?? 0, 0.95)) }));
}

/** The day on which each lesson is finished, with so many minutes a day on so many days a week. Today counts. */
export function plan(lessons: Lesson[], minutes: number, days: number, today: Date): Dated[] {
  const perDay = (minutes * days) / 7;
  let used = 0;
  return lessons.map((lesson) => {
    used += lesson.minutes;
    return { lesson, on: new Date(today.getFullYear(), today.getMonth(), today.getDate() + Math.ceil(used / perDay - 1e-9) - 1) };
  });
}
