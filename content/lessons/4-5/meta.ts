import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "worlds-still-possible", title: "Sixteen ways the night can end", line: "A tree of possible worlds. Reports come in, impossible branches fade, and the best guess moves." },
    { slug: "before-it-was-published", title: "Filed under the wrong date", line: "A figure is about March and comes out in May. See what a backtest earns when it confuses the two." },
    { slug: "average-of-the-year", title: "Buy below the average", line: "On prices of pure chance this rule wins in 96 of 100 years, if the average contains the future." },
  ],
  terms: [
    { id: "filtration", term: "Filtration", meaning: "A list, moment by moment, of every yes-or-no question that can be answered by then. It only grows." },
    { id: "adapted", term: "Adapted", meaning: "A process is adapted if its value at each moment is known at that moment." },
    { id: "predictable", term: "Predictable", meaning: "Known one step before it is used, like a stake that is placed before the round starts." },
    { id: "natural-filtration", term: "Natural filtration", meaning: "What you know by watching one process and nothing else." },
    { id: "point-in-time", term: "Point-in-time data", meaning: "Data that keeps, for every figure, the day on which it was published and each later correction." },
  ],
  formulas: [
    { name: "Filtration", tex: "\\mathcal F_0 \\subseteq \\mathcal F_1 \\subseteq \\mathcal F_2 \\subseteq \\dots", says: "What can be answered at one moment can also be answered later. Nothing is forgotten." },
    { name: "Average given what is known", tex: "\\mathbb E[X \\mid \\mathcal F_t](\\omega) = \\frac{1}{\\mathbb P(B)}\\sum_{\\omega' \\in B} X(\\omega')\\,\\mathbb P(\\omega')", says: "B is the block of worlds that cannot be told apart from ω at time t. For finitely many worlds." },
    { name: "Tower property", tex: "\\mathbb E\\bigl[\\,\\mathbb E[X \\mid \\mathcal F_t] \\bigm| \\mathcal F_s\\,\\bigr] = \\mathbb E[X \\mid \\mathcal F_s], \\qquad s \\le t", says: "An average of block averages is the average of the larger block." },
    { name: "Taking out what is known", tex: "\\mathbb E[H X \\mid \\mathcal F_t] = H\\;\\mathbb E[X \\mid \\mathcal F_t]", says: "If H is known at time t." },
    { name: "False gain from the average of the year", tex: "\\mathbb E\\Bigl[\\sum_{t=0}^{n-1}(M - S_t)(S_{t+1}-S_t)\\Bigr] = \\frac{\\sigma^2 n}{2}", says: "S is a random walk with steps of variance σ², and M is the average of all its values from day 0 to day n. The true gain is zero." },
  ],
};
