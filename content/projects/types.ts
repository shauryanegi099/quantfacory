import type { Cell } from "@/lib/python/types";

export interface Milestone {
  title: string;
  /** what to do and why, one string per paragraph. $maths$, **bold** and `code` work */
  task: string[];
  /** starts with a stub that raises NotImplementedError. Has a hidden check, and a solution that passes it */
  cell: Cell;
  /** shown under the reference solution: what the numbers say, and what a careful reader would doubt */
  comment: string[];
}

export interface Criterion {
  name: string;
  points: number;
  full: string;
  half: string;
}

export interface Project {
  slug: string;
  letter: string;
  title: string;
  /** the one question that the project answers */
  question: string;
  about: string[];
  hours: string;
  /** lessons to finish first */
  needs: string[];
  /** makes the synthetic data. Runs before everything else and prints what it made */
  data: { intro: string[]; cell: Cell };
  milestones: Milestone[];
  /** what the write-up must answer. Questions only */
  report: string[];
  /** adds up to 100 points */
  marking: Criterion[];
}
