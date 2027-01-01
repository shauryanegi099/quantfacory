import { PAPERS } from "./list";
import { questions as mit15070jMidterm } from "./mit-15-070j-midterm";
import { questions as mit15401Final } from "./mit-15-401-final";
import { questions as mit15401Midterm } from "./mit-15-401-midterm";
import { questions as mit15450Problems } from "./mit-15-450-problems";
import { questions as mit1805Exam1 } from "./mit-18-05-exam-1";
import { questions as mit1805Exam2 } from "./mit-18-05-exam-2";
import { questions as mit1805Final } from "./mit-18-05-final";
import { questions as mit1806Final } from "./mit-18-06-final";
import { questions as mit1806Quiz1 } from "./mit-18-06-quiz-1";
import { questions as mit18600Final } from "./mit-18-600-final";
import { questions as mit18600Midterm1 } from "./mit-18-600-midterm-1";
import { questions as mit18600Midterm2 } from "./mit-18-600-midterm-2";
import { questions as mit6041Final } from "./mit-6-041-final";
import type { Paper, Question } from "./types";

const QUESTIONS: Record<string, Question[]> = {
  "mit-18-06-quiz-1": mit1806Quiz1,
  "mit-18-06-final": mit1806Final,
  "mit-18-05-exam-1": mit1805Exam1,
  "mit-18-05-exam-2": mit1805Exam2,
  "mit-18-05-final": mit1805Final,
  "mit-18-600-midterm-1": mit18600Midterm1,
  "mit-18-600-midterm-2": mit18600Midterm2,
  "mit-18-600-final": mit18600Final,
  "mit-6-041-final": mit6041Final,
  "mit-15-401-midterm": mit15401Midterm,
  "mit-15-401-final": mit15401Final,
  "mit-15-450-problems": mit15450Problems,
  "mit-15-070j-midterm": mit15070jMidterm,
};

export const ALL_PAPERS: Paper[] = PAPERS.map((p) => ({ ...p, questions: QUESTIONS[p.slug] }));
