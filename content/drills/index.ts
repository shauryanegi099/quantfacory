import type { Drill } from "@/lib/drill";

export type DrillFile = { drills: Record<string, Drill[]> };

/** One file for each module, loaded when a page needs it. */
export const DRILL_FILES: (() => Promise<DrillFile>)[] = [
  () => import("./m0"), () => import("./m1"), () => import("./m2"), () => import("./m3"), () => import("./m4"), () => import("./m5"),
  () => import("./m6"), () => import("./m7"), () => import("./m8"), () => import("./m9"), () => import("./m10"), () => import("./m11"),
  () => import("./m12"), () => import("./m13"), () => import("./m14"), () => import("./m15"), () => import("./m16"), () => import("./m17"),
  () => import("./m18"), () => import("./m19"), () => import("./m20"), () => import("./m21"), () => import("./m22"), () => import("./m23"),
];

export const loadModule = async (module: number) => (await DRILL_FILES[module]()).drills;
export const loadDrills = async (lesson: string) => (await loadModule(Number(lesson.split(".")[0])))[lesson] ?? [];
