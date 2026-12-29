import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "the-right-step", title: "How large must a short step be?", line: "Let the moves shrink like the root of the step, and the tree fills a bell. Any other rule ends in a spike or in chaos." },
    { slug: "corner-between-nodes", title: "The corner between two nodes", line: "A tree sees the payoff only at its nodes. Where the corner falls between them decides whether the price is too high or too low." },
    { slug: "better-steps", title: "More steps, or better steps", line: "With strike and share at 100, the plain tree needs 2,000 steps for an error of 0.001. Two smoothed trees with 24 and 48 steps do it too." },
  ],
  terms: [
    { id: "convergence-order", term: "Order of convergence", meaning: "How fast an error falls when the steps get finer. Order one means that twice the steps give half the error." },
    { id: "extrapolation", term: "Extrapolation", meaning: "Combining two rough answers of different fineness so that the main part of their errors cancels." },
  ],
  formulas: [
    { name: "From the tree to the lognormal", tex: "\\log u_n, \\log d_n \\to 0, \\quad n\\,q_n(1-q_n)\\Bigl(\\log\\frac{u_n}{d_n}\\Bigr)^2 \\to \\sigma^2T", says: "The two conditions on the moves, with q the weight that makes the share grow like the bank. Then log Sₙ becomes normal with variance σ²T, and tree prices converge." },
    { name: "Price of a call in the limit", tex: "C = S_0N(d_1) - Ke^{-rT}N(d_2), \\quad d_{1,2} = \\frac{\\log\\frac{S_0}{K} + (r \\pm \\frac{\\sigma^2}{2})T}{\\sigma\\sqrt T}", says: "The limit of the tree price for a European call without dividends. d₁ takes the plus sign." },
    { name: "Two trees combined", tex: "2P_{2n} - P_n", says: "Removes an error of the form c/n. Only if the error really has this form, so smooth the payoff first." },
  ],
};
