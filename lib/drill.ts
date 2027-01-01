/** Practice questions with an answer that the site checks, and new numbers whenever the reader wants them. */
import { createRng, mixSeed } from "@/lib/quant/rng";

export type Values = Record<string, number>;

export interface Drill {
  title: string;
  /** the values each letter can take. Every mix must make sense. */
  vary: Record<string, readonly number[]>;
  ask: (v: Values) => string;
  /** the right answer, in the unit that `unit` names */
  answer: (v: Values) => number;
  /** the way there, line by line, with these numbers. `a` is the answer, rounded. */
  why: (v: Values, a: string) => string;
  /** shown behind the box, such as "%" or "years" */
  unit?: string;
  /** digits after the point in the solution */
  digits: number;
  /** how far off an answer may be: a share of it. 1% unless said otherwise */
  tol?: number;
}

/** "3 + -2" reads as "3 - 2", and "3 - -2" as "3 + 2". */
const tidy = (s: string) =>
  s
    .replace(/\+ -(?=[\d.])/g, "- ")
    .replace(/- -(?=[\d.])/g, "+ ")
    // "1x" is x, and "1\,dW" is dW. Only inside formulas.
    .split("$")
    .map((piece, i) => (i % 2 ? piece.replace(/(?<![\d.,^_a-zA-Z])1(?:\\,)?(?=[a-zA-Z]|\\varepsilon|\\sin|\(x)/g, "").replace(/\^1(?![\d.])/g, "") : piece))
    .join("$")
    .replace(/(^|[^\d.])1 (\w+)\(s\)/g, "$11 $2")
    .replace(/\(s\)/g, "s");

/** d(title, values, question, answer, way there, { unit, digits }) */
export function d<V extends Record<string, readonly number[]>>(title: string, vary: V, ask: (v: { [K in keyof V]: number }) => string, answer: (v: { [K in keyof V]: number }) => number, why: (v: { [K in keyof V]: number }, a: string) => string, { digits = 2, unit, tol }: { digits?: number; unit?: string; tol?: number } = {}): Drill {
  return { title, vary, ask: (v: { [K in keyof V]: number }) => tidy(ask(v)), answer, why: (v: { [K in keyof V]: number }, a: string) => tidy(why(v, a)), digits, unit, tol } as unknown as Drill;
}

/** The numbers of one question. Deal 0 is the same for everybody, and another deal changes them. */
export function deal(drill: Drill, number: number, turn: number): Values {
  const rng = createRng(mixSeed(number + 1, turn + 1));
  return Object.fromEntries(Object.entries(drill.vary).map(([name, list]) => [name, list[Math.floor(rng.uniform() * list.length)]]));
}

/** A rounded number without a minus sign in front of zero, and with a comma for thousands left out. */
export const show = (x: number, digits = 2) => {
  const s = x.toFixed(digits);
  return Number(s) === 0 ? s.replace("-", "") : s;
};
