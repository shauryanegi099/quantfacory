/** Turning a guess and the truth into an honest sentence. */

export interface Guess {
  question: string;
  min: number;
  max: number;
  step?: number;
  /** move the slider by ratios, for answers that could be far apart */
  log?: boolean;
  start: number;
  truth: number;
  format: (x: number) => string;
  /** why the answer is what it is */
  why: string;
}

/** The number inside "−12.5%", or undefined if the text is not a percentage. */
function percentage(text: string): number | undefined {
  const m = /^([-−+±]?)([\d,]+(?:\.\d+)?)%$/.exec(text.trim());
  return m ? (/[-−]/.test(m[1]) ? -1 : 1) * Number(m[2].replaceAll(",", "")) : undefined;
}

/**
 * The slider usually starts at the naive answer. So a guess is praised only if it comes clearly closer than the start.
 * Between 60% and 87.5% lie 27.5 percentage points. "Too low, by 31%" would be read as something else.
 */
export function judge(guess: number, truth: number, start?: number, format?: (x: number) => string): string {
  if (guess === truth) return "Exactly right.";
  if (truth === 0 || guess === 0) return guess > truth ? "Too high." : "Too low.";
  if (guess > 0 !== truth > 0) return "The other direction.";
  const factor = Math.max(guess / truth, truth / guess);
  const side = guess > truth ? "high" : "low";
  if (factor <= 3 && start !== undefined && Math.abs(guess - truth) > 0.6 * Math.abs(start - truth)) {
    const [a, b] = format ? [percentage(format(guess)), percentage(format(truth))] : [];
    if (a !== undefined && b !== undefined && a !== b) {
      const gap = Number(Math.abs(a - b).toFixed(2));
      return `Too ${side}, by ${gap} percentage ${gap === 1 ? "point" : "points"}.`;
    }
    return `Too ${side}, by ${Math.max(1, Math.round(100 * Math.abs(guess / truth - 1)))}%.`;
  }
  if (factor <= 1.1) return "Almost exactly right.";
  if (factor <= 1.5) return `Close, and a little ${side}.`;
  if (factor <= 3) return `The right size, but ${side}.`;
  return `Too ${side}, by a factor of ${factor < 10 ? factor.toFixed(1).replace(".0", "") : Math.round(factor)}.`;
}

/** Slider position in [0, 1] for a value, and back. */
export const toSlider = (g: Guess, v: number) => (g.log ? Math.log(v / g.min) / Math.log(g.max / g.min) : (v - g.min) / (g.max - g.min));
export function fromSlider(g: Guess, f: number): number {
  if (!g.log) {
    const step = g.step ?? 1;
    return Math.min(g.max, Number((g.min + Math.round((f * (g.max - g.min)) / step) * step).toPrecision(12)));
  }
  const raw = g.min * (g.max / g.min) ** f;
  return Math.min(g.max, Math.max(g.min, Number(raw.toPrecision(2))));
}
