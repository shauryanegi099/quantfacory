import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "two-rates-near-zero", title: "The same luck near the floor", line: "Two rates are pulled to the same level by the same luck. One of them walks through zero, the other one cannot." },
    { slug: "flat-average-falling-curve", title: "The average stays, the curve falls", line: "Rates over thirty years that stay at 4% on average. The bond says less than 4%." },
    { slug: "one-rate-moves-all", title: "One handle for the whole curve", line: "Pull at the short end and watch how far each year follows." },
  ],
  terms: [
    { id: "short-rate", term: "Short rate", meaning: "The interest rate for lending over the next instant. In practice the overnight rate stands in for it." },
    { id: "short-rate-model", term: "Short-rate model", meaning: "A model in which one random rate for the next instant decides the price of every bond." },
    { id: "vasicek-model", term: "Vasicek model", meaning: "A short rate that is pulled back to a usual level, with luck of constant size. Later rates are normal, and they can be negative." },
    { id: "cir-model", term: "CIR model of the short rate", meaning: "A short rate that is pulled back to a usual level, with luck that goes with the square root of the rate. It is never negative." },
    { id: "one-factor", term: "One-factor model", meaning: "A model with a single source of luck. All rates then move at the same moments, and in fixed proportions." },
  ],
  formulas: [
    { name: "Bond price from the short rate", tex: "P(t,T) = \\mathbb{E}^{Q}_t\\Bigl[e^{-\\int_t^T r_s\\,ds}\\Bigr]", says: "The average under Q, seen from time t, of what one unit at T is worth along each path." },
    { name: "Vasicek bond price", tex: "\\begin{aligned} P &= e^{A(\\tau) - B(\\tau)\\,r_t}, \\quad B = \\frac{1 - e^{-\\kappa\\tau}}{\\kappa} \\\\ A &= \\Bigl(\\theta - \\frac{\\sigma^2}{2\\kappa^2}\\Bigr)(B - \\tau) - \\frac{\\sigma^2 B^2}{4\\kappa} \\end{aligned}", says: "τ is the time left. θ is the level under Q." },
    { name: "CIR bond price", tex: "\\begin{aligned} P &= e^{A(\\tau) - B(\\tau)\\,r_t}, \\quad \\gamma = \\sqrt{\\kappa^2 + 2\\xi^2} \\\\ B &= \\frac{2(e^{\\gamma\\tau} - 1)}{(\\gamma + \\kappa)(e^{\\gamma\\tau} - 1) + 2\\gamma} \\\\ A &= \\frac{2\\kappa\\theta}{\\xi^2}\\ln\\frac{2\\gamma\\,e^{(\\kappa+\\gamma)\\tau/2}}{(\\gamma + \\kappa)(e^{\\gamma\\tau} - 1) + 2\\gamma} \\end{aligned}", says: "The same shape. The luck enters B as well, because it depends on the rate." },
    { name: "Forward rate in the Vasicek model", tex: "f(\\tau) = \\theta + (r_t - \\theta)\\,e^{-\\kappa\\tau} - \\tfrac12\\sigma^2 B(\\tau)^2", says: "The expected short rate under Q, minus a term for convexity." },
    { name: "Law of a later Vasicek rate", tex: "r_t \\sim \\mathcal{N}\\Bigl(\\theta + (r_0 - \\theta)e^{-\\kappa t},\\; \\frac{\\sigma^2}{2\\kappa}\\bigl(1 - e^{-2\\kappa t}\\bigr)\\Bigr)", says: "Exact for any time step. The chance of a negative rate is never zero." },
  ],
};
