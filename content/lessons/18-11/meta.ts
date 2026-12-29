import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "how-much-worse", title: "Once it is bad, how much worse?", line: "A threshold moves out into the tail. The losses beyond it settle on one family of curves." },
    { slug: "three-hundred-answers", title: "Three hundred honest answers", line: "Everybody uses the right method on ten years of data. The answers for one day in forty years are far apart." },
    { slug: "which-move-breaks-us", title: "Which move breaks us?", line: "The set of equally likely moves grows until it touches the loss that ends the desk." },
  ],
  terms: [
    { id: "excess", term: "Excess over a threshold", meaning: "How far a loss goes beyond a chosen threshold, counted only on the days that pass it." },
    { id: "generalised-pareto", term: "Generalised Pareto distribution", meaning: "The family of curves that excesses over a high threshold settle on. It has a scale β and a shape ξ." },
    { id: "tail-shape", term: "Shape of a tail", meaning: "The number ξ. Above 0 the tail is a power law with exponent 1/ξ, at 0 it falls like an exponential, and below 0 there is a largest possible loss." },
    { id: "stress-test", term: "Stress test", meaning: "Computing the loss of today's book for a bad day that somebody has written down, whatever its chance." },
    { id: "reverse-stress-test", term: "Reverse stress test", meaning: "Starting from the loss that would end the firm, and searching for the most likely move that causes it." },
  ],
  formulas: [
    { name: "Generalised Pareto tail", tex: "\\mathbb P(L - u > y \\mid L > u) \\approx \\Bigl(1 + \\frac{\\xi y}{\\beta}\\Bigr)^{-1/\\xi}", says: "For a high threshold u. With ξ = 0 read it as e^(−y/β)." },
    { name: "Loss that is passed with the chance p", tex: "x_p = u + \\frac\\beta\\xi\\Bigl[\\Bigl(\\frac p{p_u}\\Bigr)^{-\\xi} - 1\\Bigr]", says: "p_u is the share of the days beyond the threshold, and p is smaller than p_u." },
    { name: "Expected shortfall in the tail", tex: "\\mathrm{ES} = \\frac{x_p + \\beta - \\xi u}{1 - \\xi}", says: "At the level 1 − p, for ξ below 1." },
    { name: "Error of the shape", tex: "\\mathrm{se}(\\hat\\xi) \\approx \\frac{1 + \\xi}{\\sqrt m}", says: "m is the number of excesses. For independent days, a high threshold and ξ above −1/2." },
    { name: "Record beaten", tex: "\\mathbb P(\\text{worst of the next } m > \\text{worst of the last } n) = \\frac m{n + m}", says: "For independent days from one distribution without ties." },
    { name: "Reverse stress test", tex: "x^* = -K\\,\\frac{\\Sigma w}{w^\\top\\Sigma w}, \\qquad d = \\frac K{\\sqrt{w^\\top\\Sigma w}}", says: "Most likely move with loss K for a book with weights w and normal moves with covariance Σ, and its distance in standard deviations." },
  ],
};
