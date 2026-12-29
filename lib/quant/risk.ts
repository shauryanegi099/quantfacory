import { normInv, normPdf } from "./normal";

/** Loss exceeded with probability 1 − level, for a normal P&L with zero mean. */
export function normalVaR(sd: number, level: number): number {
  return sd * normInv(level);
}

/** Average loss, given that the loss is beyond VaR. */
export function normalES(sd: number, level: number): number {
  return (sd * normPdf(normInv(level))) / (1 - level);
}

/** Probability of reaching `target` before 0, betting 1 at a time and winning each bet with probability p. */
export function gamblersRuin(start: number, target: number, p: number): number {
  if (p === 0.5) return start / target;
  const ratio = (1 - p) / p;
  return (1 - ratio ** start) / (1 - ratio ** target);
}
