"use client";
/**
 * Everything the site remembers, kept in this browser only. One module owns it,
 * so export, import and any later move to IndexedDB happen in one place.
 */
import { useSyncExternalStore } from "react";
import type { Card } from "ts-fsrs";

export type SavedCard = Omit<Card, "due" | "last_review"> & { due: string; last_review?: string };

export interface Saved {
  version: 1;
  /** lesson id → date finished */
  done: Record<string, string>;
  /** last lesson opened */
  last?: string;
  notes: Record<string, string>;
  /** edited Python, by cell id */
  code: Record<string, string>;
  /** best quiz score, by lesson id */
  quiz: Record<string, { right: number; of: number }>;
  cards: Record<string, SavedCard>;
  models: Record<string, string>;
  /** research tasks ticked off, and workshop functions that passed every check */
  research: Record<string, string>;
  /** where the reader stopped, by lesson id */
  place: Record<string, Place>;
  /** study time by local date, "2026-12-28" */
  days: Record<string, Day>;
  /** guesses made before an animation played, by scene and step */
  guesses: Record<string, { guess: number; truth: number }>;
  /** finished exams, by the time they ended */
  exams: Record<string, { kind: string; right: number; of: number }>;
  /** the reader's own marks for a project, by project and criterion: 0, 0.5 or 1 */
  marks: Record<string, number>;
  /** practice questions with a checked answer, by lesson and number: how often right, and how often tried */
  drills: Record<string, { right: number; tries: number }>;
  /** answers to an exam paper, by paper and part, "18-600-midterm-1/3b" */
  sheets: Record<string, SheetEntry>;
  /** minutes a day to aim for */
  goal: number;
  /** which lessons to offer first */
  route: "papers" | "course" | "derivatives" | "trading" | "interview";
  /** days a week the plan counts on */
  week: number;
}

export interface SheetEntry {
  text: string;
  /** the verdict on the text, once it was checked */
  verdict?: "right" | "close" | "wrong" | "unreadable";
  /** the solution was opened before the answer was right, so it earns nothing */
  seen?: true;
  /** the reader's own mark for a proof or an explanation: 0, 0.5 or 1 */
  mark?: number;
}

export interface Place {
  part: string;
  title: string;
  /** share of the lesson behind the reader, 0 to 1 */
  share: number;
}

export interface Day {
  seconds: number;
  /** the goal that day, in minutes, so changing it later does not rewrite the past */
  goal: number;
}

const KEY = "quant-course";
const EMPTY: Saved = { version: 1, done: {}, notes: {}, code: {}, quiz: {}, cards: {}, models: {}, research: {}, place: {}, days: {}, guesses: {}, exams: {}, marks: {}, drills: {}, sheets: {}, goal: 20, route: "papers", week: 6 };
const ROUTE_NAMES: Saved["route"][] = ["papers", "course", "derivatives", "trading", "interview"];
const MAPS = ["done", "notes", "code", "quiz", "cards", "models", "research", "place", "days", "guesses", "exams", "marks", "drills", "sheets"] as const;

let cache: Saved | undefined;
const listeners = new Set<() => void>();

function parse(text: string | null): Saved {
  if (!text) return EMPTY;
  const data = JSON.parse(text) as Partial<Saved> | null;
  if (data?.version !== 1) throw new Error("This file was not saved by this site");
  const merged = { ...EMPTY, ...data };
  for (const key of MAPS) {
    if (typeof merged[key] !== "object" || merged[key] === null) throw new Error(`"${key}" is damaged in this file`);
  }
  if (!(merged.goal > 0)) throw new Error('"goal" is damaged in this file');
  if (!ROUTE_NAMES.includes(merged.route)) merged.route = "papers";
  if (!(merged.week >= 1 && merged.week <= 7)) merged.week = 6;
  return merged;
}

function read(): Saved {
  if (!cache) {
    const text = localStorage.getItem(KEY);
    try {
      cache = parse(text);
    } catch {
      // Never overwrite something we could not read.
      localStorage.setItem(`${KEY}-damaged`, text ?? "");
      cache = EMPTY;
    }
  }
  return cache;
}

function write(next: Saved) {
  cache = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = undefined;
      listener();
    }
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useSaved(): Saved {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function update(change: (saved: Saved) => Partial<Saved>) {
  const now = read();
  write({ ...now, ...change(now) });
}

type MapKey = (typeof MAPS)[number];

/** Set one entry, or remove it by passing undefined. */
export function setEntry<K extends MapKey>(key: K, id: string, value: Saved[K][string] | undefined) {
  update((s) => {
    const next = { ...s[key] } as Record<string, unknown>;
    if (value === undefined) delete next[id];
    else next[id] = value;
    return { [key]: next } as Partial<Saved>;
  });
}

export const exportText = () => JSON.stringify(read(), null, 2);

/** Replaces everything saved. Throws a readable error if the file is not ours. */
export function importText(text: string) {
  let next: Saved;
  try {
    next = parse(text);
  } catch (e) {
    throw new Error(e instanceof SyntaxError ? "This is not a JSON file" : (e as Error).message);
  }
  write(next);
}
