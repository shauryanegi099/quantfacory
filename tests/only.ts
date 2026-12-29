/** LESSON=0.1 (or several, with commas) limits the lesson checks to those lessons. */
import { WRITTEN_LESSONS } from "@/content/lessons";

const only = process.env.LESSON?.split(",");
export const LESSONS_TO_CHECK = Object.entries(WRITTEN_LESSONS).filter(([id]) => !only || only.includes(id));
export const SINGLE = only !== undefined;
