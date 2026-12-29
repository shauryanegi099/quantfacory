/** Which lesson comes next. Every route visits its own lessons first, with what they build on, then the rest of the course. */
import { lesson, LESSONS, MODULES, neededBefore, type Lesson, type Module } from "@/content/curriculum";
import { papersFor } from "@/content/research";
import type { Saved } from "@/lib/storage";

export type Route = Saved["route"];

interface Way {
  name: string;
  /** what is finished when the first `core` lessons are done */
  goal: string;
  core: number;
  lessons: Lesson[];
}

/** These lessons with their groundwork, in the order of the course, then all the others. */
function way(name: string, goal: string, ids: string[]): Way {
  const own = new Set([...ids, ...neededBefore(ids).map((l) => l.id)]);
  return { name, goal, core: own.size, lessons: [...LESSONS.filter((l) => own.has(l.id)), ...LESSONS.filter((l) => !own.has(l.id))] };
}
const parts = (...n: number[]) => LESSONS.filter((l) => n.includes(MODULES[l.module].part)).map((l) => l.id);
const modules = (...n: number[]) => LESSONS.filter((l) => n.includes(l.module)).map((l) => l.id);

export const ROUTES: Record<Route, Way> = {
  papers: way("What my papers need, first", "What your papers need", LESSONS.filter((l) => papersFor(l.id).length).map((l) => l.id)),
  course: way("The whole course, in order", "The whole course", LESSONS.map((l) => l.id)),
  derivatives: way("Derivatives first", "Derivatives, rates and credit", parts(1, 2, 3, 4, 5)),
  trading: way("Trading first", "Trading and portfolios", [...parts(1, 2, 6), ...modules(4, 9, 12)]),
  interview: way("Interview sprint", "The interview sprint", ["3.3", "3.5", "12.2", "21.3", "21.5", "21.6", "21.7", "21.8"]),
};
export const NEEDED = ROUTES.papers.core;

type Progress = Pick<Saved, "done" | "last" | "place" | "route">;
const open = (s: Progress) => (l: Lesson) => l.status !== "planned" && !s.done[l.id];

/** The lesson to offer: one that was started and not finished, or else the first open one on the route. */
export function nextLesson(s: Progress): Lesson | undefined {
  const lessons = ROUTES[s.route].lessons;
  return lessons.find((l) => l.id === s.last && s.place[l.id] && open(s)(l)) ?? lessons.find(open(s));
}

/** What follows a lesson that has just been finished: the next open one on the route, or else the first one left behind. */
export function lessonAfter(s: Progress, id: string): Lesson | undefined {
  const lessons = ROUTES[s.route].lessons;
  const at = lessons.findIndex((l) => l.id === id);
  const isOpen = (l: Lesson) => l.id !== id && open(s)(l);
  return lessons.slice(at + 1).find(isOpen) ?? lessons.find(isOpen);
}

/** A project as the end of a lesson needs it. */
export interface Door {
  slug: string;
  title: string;
  needs: string[];
}

/** What a finished lesson completes: its module, and the projects that waited for it. */
export function completes(done: Saved["done"], id: string, projects: Door[]): { module?: Module; projects: Door[] } {
  const has = (x: string) => done[x] !== undefined;
  const own = MODULES[lesson(id).module];
  return {
    module: own.lessons.every((l) => has(l.id)) ? own : undefined,
    projects: projects.filter((p) => p.needs.includes(id) && p.needs.every(has)),
  };
}
