import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "fractions-covered", title: "A tile on every fraction", line: "Fractions are everywhere on the line, and tiles of any total width you like can cover them all." },
    { slug: "flips-on-a-line", title: "Every series of coin flips lives on one line", line: "Read a point of a line as heads and tails, and probabilities turn into lengths." },
    { slug: "ever-closed", title: "Closed one day", line: "Desks with a small edge and a loss limit. The chance of being closed grows, and then it stops growing." },
  ],
  terms: [
    { id: "measure", term: "Measure", meaning: "A rule that gives each event a size, such as a length, a count or a probability, so that the sizes of pieces that do not overlap add up." },
    { id: "probability-space", term: "Probability space", meaning: "The three things that a model of chance must name: the outcomes, the events, and the probability of each event." },
    { id: "lebesgue-measure", term: "Lebesgue measure", meaning: "Ordinary length, extended from intervals to all Borel sets of the line." },
    { id: "null-set", term: "Null set", meaning: "A set of size zero. It need not be empty. An event of probability zero is one." },
    { id: "point-mass", term: "Point mass", meaning: "The measure that puts a size of 1 on a single point and nothing anywhere else." },
    { id: "union-bound", term: "Union bound", meaning: "The chance that at least one of several events happens is at most the sum of their chances, however they are linked." },
  ],
  formulas: [
    { name: "Measure", tex: "\\mu(\\varnothing) = 0, \\qquad \\mu\\Bigl(\\bigcup_n A_n\\Bigr) = \\sum_n \\mu(A_n)", says: "For events A₁, A₂, … that do not overlap. A probability is a measure with P(Ω) = 1." },
    { name: "Union bound", tex: "\\mathbb P\\Bigl(\\bigcup_n A_n\\Bigr) \\le \\sum_n \\mathbb P(A_n)", says: "For any events, overlapping or not, linked or not." },
    { name: "Growing events", tex: "A_1 \\subseteq A_2 \\subseteq \\cdots \\;\\Rightarrow\\; \\mathbb P\\Bigl(\\bigcup_n A_n\\Bigr) = \\lim_{n\\to\\infty} \\mathbb P(A_n)", says: "The chance of \"ever\" is the limit of the chances of \"by step n\"." },
    { name: "Ever falling k below the start", tex: "\\Bigl(\\frac{1-p}{p}\\Bigr)^k \\quad (p > \\tfrac12)", says: "For steps of +1 with probability p and −1 otherwise, for ever. For p ≤ ½ the chance is 1." },
  ],
};
