import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "luck-with-the-root", title: "Few members, little luck", line: "A small running club and a large one grow and shrink. Chance shakes the large one more, but far less than its size suggests." },
    { slug: "does-it-touch-zero", title: "Does it ever touch zero?", line: "Four hundred variances wander above zero. Change the size of the luck, and at one exact value they stop touching the ground." },
    { slug: "root-of-a-negative", title: "The root of a negative number", line: "A computer walks in steps and lands below zero. Three repairs, and only one of them keeps the average right." },
  ],
  terms: [
    { id: "square-root-process", term: "Square-root process", meaning: "A random path that is pulled back to a usual level and whose luck goes with the root of its height. It never falls below zero. Also called CIR process." },
    { id: "feller-condition", term: "Feller condition", meaning: "Twice the speed of return times the usual level is at least the square of the luck. Then a square-root process that starts above zero never reaches zero." },
    { id: "gamma-distribution", term: "Gamma distribution", meaning: "A distribution on the numbers above zero with a shape and a scale. With shape 1 it is the exponential distribution, with a large shape it is close to a normal one." },
  ],
  formulas: [
    { name: "Square-root process", tex: "dX = \\kappa(\\theta - X)\\,dt + \\xi\\sqrt X\\,dB", says: "Pull towards θ with speed κ. The luck fades with the root of X, so X stays at or above zero." },
    { name: "Feller condition", tex: "2\\kappa\\theta \\ge \\xi^2", says: "If it holds, zero is never reached from a start above zero. If it fails, zero is reached at some time for certain, and left again." },
    { name: "Mean and variance of a square-root process", tex: "\\begin{aligned} \\mathbb E[X_t] &= \\theta + (x_0-\\theta)e^{-\\kappa t} \\\\ \\operatorname{Var}(X_t) &= \\frac{x_0\\xi^2}{\\kappa}\\bigl(e^{-\\kappa t} - e^{-2\\kappa t}\\bigr) + \\frac{\\theta\\xi^2}{2\\kappa}\\bigl(1 - e^{-\\kappa t}\\bigr)^2 \\end{aligned}", says: "The mean is that of the Ornstein-Uhlenbeck process. Feller's condition plays no part here." },
    { name: "Exact step of a square-root process", tex: "\\begin{aligned} X_{t+\\Delta} &= c\\,\\chi^2_d(\\lambda) \\\\ c &= \\frac{\\xi^2}{4\\kappa}\\bigl(1 - e^{-\\kappa\\Delta}\\bigr) \\\\ d &= \\frac{4\\kappa\\theta}{\\xi^2}, \\quad \\lambda = \\frac{X_t\\,e^{-\\kappa\\Delta}}{c} \\end{aligned}", says: "Noncentral chi-square with d degrees of freedom and noncentrality λ. Exact for every Δ, whether Feller's condition holds or not." },
    { name: "Long-run distribution of a square-root process", tex: "X_\\infty \\sim \\text{Gamma}\\Bigl(\\text{shape } \\frac{2\\kappa\\theta}{\\xi^2},\\ \\text{scale } \\frac{\\xi^2}{2\\kappa}\\Bigr)", says: "Mean θ, variance θξ²/(2κ). The shape is Feller's ratio." },
    { name: "Average variance over a time T", tex: "\\mathbb E\\Bigl[\\frac1T\\int_0^T v_t\\,dt\\Bigr] = \\theta + (v_0 - \\theta)\\frac{1 - e^{-\\kappa T}}{\\kappa T}", says: "For a variance that is pulled back to θ. The size of the luck does not matter." },
  ],
};
