import type { Cell } from "./python/types";

/** The twelve things every lesson contains, in order. Titles vary; these do not. */
export const LESSON_PARTS = ["Question", "Intuition", "RealWorld", "Maths", "Animation", "QuantUse", "ChangesTheAnalysis", "PythonAnalysis", "WhenItBreaks", "Practice", "QuickQuiz", "Recap"] as const;

/** The eight steps of every mathematical model analysis. */
export const MODEL_STEPS = ["modelling", "assumptions", "equations", "code", "check", "sensitivity", "fit", "verdict"] as const;
export type ModelStepName = (typeof MODEL_STEPS)[number];

export interface QuizQuestion {
  question: string;
  options: {
    text: string;
    /** set on exactly one option */
    correct?: true;
    /** why this answer is right, or the misunderstanding behind it */
    why: string;
  }[];
}

export interface ReviewCard {
  id: string;
  front: string;
  back: string;
}

export interface ModelCard {
  title: string;
  decision: string;
  equation: string;
  assumptions: string;
  check: string;
  matters: string;
  trust: string;
  doubt: string;
}

export interface LessonData {
  quiz: QuizQuestion[];
  cards: ReviewCard[];
  model: ModelCard;
  cells: Record<string, Cell>;
}

/** What a lesson adds to the site's shared lists. One plain object in meta.ts, with no imports that run. */
export interface LessonMeta {
  /** draft: written, not yet looked at by a person or an independent checker */
  status: "draft" | "ready";
  scenes: { slug: string; title: string; line: string }[];
  /** new words for the glossary, usable in every lesson as <Term id="…"> */
  terms: { id: string; term: string; meaning: string }[];
  /** the key formulas, for the formula sheet */
  formulas: { name: string; tex: string; says: string }[];
}

/** One number in the text, computed again by the tests: what it is, the calculation, what the lesson says, and how far apart they may be. */
export type Fact = [what: string, computed: number, said: number, tolerance: number];
