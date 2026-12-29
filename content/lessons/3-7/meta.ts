import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "slips-from-a-hat", title: "Nine slips in a hat", line: "Draw nine deliveries with replacement, note the median, repeat. The spread of the medians is the error bar." },
    { slug: "blocks-of-days", title: "Shuffle days, or move whole blocks", line: "Single days destroy the waves of a linked series and give an error bar that is far too short. Blocks keep them." },
    { slug: "same-days-for-both", title: "The same days for both funds", line: "Draw the same days for two funds and their shared luck cancels. Draw different days and a real gap looks like nothing." },
  ],
  terms: [
    { id: "bootstrap", term: "Bootstrap", meaning: "A way to find error bars by drawing new samples from your own data, with replacement, and working out the estimate again each time." },
    { id: "resample", term: "Resample", meaning: "A new sample of the same size, drawn with replacement from the data. Some values come up several times and others not at all." },
    { id: "percentile-range", term: "Percentile range", meaning: "The simplest bootstrap range: the middle 95% of the estimates from all resamples." },
    { id: "block-bootstrap", term: "Block bootstrap", meaning: "A bootstrap for linked data. It draws whole runs of neighbouring days, so that the links inside each run survive." },
    { id: "paired-draws", term: "Paired draws", meaning: "Drawing the same days for all series that are compared, so that what they share cancels in the difference." },
  ],
  formulas: [
    { name: "Bootstrap standard error", tex: "\\mathrm{SE} \\approx \\sqrt{\\frac1B\\sum_{r=1}^{B}\\bigl(T^*_r - \\overline{T^*}\\bigr)^2}", says: "The spread of the estimate T over B resamples. It works for any estimate you can compute, if the draws are independent pieces." },
    { name: "Bootstrap of an average, exact", tex: "\\operatorname{Var}^*(\\bar X^*) = \\frac{1}{n^2}\\sum_i (x_i-\\bar x)^2", says: "The usual s²/n with n in place of n − 1. For averages the bootstrap gives nothing new, which is a first check of the idea." },
    { name: "What blocks of length b keep", tex: "1 + 2\\sum_{\\ell=1}^{b-1}\\Bigl(1-\\frac{\\ell}{b}\\Bigr)\\rho_\\ell", says: "The variance of an average, compared with single days. Pairs of days at distance ℓ stay together in b − ℓ of b cases." },
    { name: "Noise from too few resamples", tex: "\\frac{\\text{error of the SE}}{\\mathrm{SE}} \\approx \\frac{1}{\\sqrt{2B}}", says: "With 2,000 resamples the standard error itself is off by about 1.6%. More resamples do not replace data." },
  ],
};
