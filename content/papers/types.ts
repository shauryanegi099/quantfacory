import type { Answer } from "@/lib/answer";

export interface Part {
  /** "" for a question without parts, otherwise "a", "b", … */
  id: string;
  ask: string;
  answer: Answer;
  hint?: string;
  solution: string;
}

export interface Question {
  title: string;
  points: number;
  /** what all parts share */
  given?: string;
  parts: Part[];
  /** where to read again after a mistake */
  lessons: string[];
}

export interface PaperInfo {
  slug: string;
  /** "18.600 Probability and Random Variables, Fall 2019" */
  course: string;
  title: string;
  about: string;
  /** minutes the original allows, or a fair guess where it names none */
  minutes: number;
  /** the original and the official solution, on MIT OpenCourseWare */
  original: string;
  official: string;
  /** anything a reader of the original should know, such as a question left out or a slip in the official solution */
  note?: string;
}

export interface Paper extends PaperInfo {
  questions: Question[];
}

export const value = (is: string | number, more: { tol?: number; abs?: number; unit?: string } = {}): Answer => ({ kind: "value", is: String(is), ...more });
export const formula = (is: string, ranges: Record<string, [number, number]>): Answer => ({ kind: "formula", is, in: ranges });
export const choice = (is: number, ...options: string[]): Answer => ({ kind: "choice", is, options });
/** What a full answer must contain. The reader marks it. */
export const own = (...marks: string[]): Answer => ({ kind: "own", marks });
export const part = (id: string, ask: string, answer: Answer, solution: string, hint?: string): Part => ({ id, ask, answer, solution, hint });
