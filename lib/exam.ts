/** Choosing exam questions. Pure, so it can be tested. */
import type { Rng } from "@/lib/quant/rng";

export function shuffle<T>(list: readonly T[], rng: Rng): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng.uniform() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A mixed paper: about half questions with options and half from memory, in random order. */
export function mixedPaper<T>(picks: readonly T[], recalls: readonly T[], length: number, rng: Rng): T[] {
  const a = shuffle(picks, rng);
  const b = shuffle(recalls, rng);
  const wantA = Math.max(Math.min(Math.ceil(length / 2), a.length), length - b.length);
  return shuffle([...a.slice(0, wantA), ...b.slice(0, length - Math.min(wantA, a.length))], rng);
}

/** Up to five questions for one stage: its own first, then some from the stages before it. */
export function professorPaper(stages: readonly { questions: readonly string[] }[], stage: number, rng: Rng): string[] {
  const own = shuffle(stages[stage].questions, rng);
  const earlier = shuffle(stages.slice(0, stage).flatMap((s) => s.questions), rng);
  return [...own, ...earlier].slice(0, Math.max(5, own.length));
}

/** A paper over one module. It goes round the lessons, so that each one is asked about before any is asked twice, and takes options and recall in turn. */
export function modulePaper<T>(lessons: readonly { picks: readonly T[]; recalls: readonly T[] }[], length: number, rng: Rng): T[] {
  const left = shuffle(lessons, rng).map((l) => [shuffle(l.picks, rng), shuffle(l.recalls, rng)]);
  const out: T[] = [];
  for (let turn = 0; out.length < length && left.some(([a, b]) => a.length + b.length); turn++) {
    const [a, b] = left[turn % left.length];
    const [first, second] = (turn + Math.floor(turn / left.length)) % 2 ? [b, a] : [a, b];
    const q = first.shift() ?? second.shift();
    if (q !== undefined) out.push(q);
  }
  return shuffle(out, rng);
}
/** Questions in a module exam, and the share that counts as knowing the module. */
export const MODULE_QUESTIONS = 10;
export const MODULE_PASS = 0.8;
