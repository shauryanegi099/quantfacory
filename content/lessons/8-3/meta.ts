import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "mean-reversion", title: "Mean reversion", line: "A ball between two springs is pulled away and let go. It comes back, and then it keeps trembling, always equally wide." },
    { slug: "same-width-other-speed", title: "Equally wide, not equally fast", line: "Two gaps stand at the same height above their level. One trade is over in weeks, the other in years." },
    { slug: "speed-from-one-year", title: "A half-life from one year of data", line: "Hundreds of people measure how fast a gap closes. Even a gap that never closes gets a half-life." },
  ],
  terms: [
    { id: "ornstein-uhlenbeck", term: "Ornstein-Uhlenbeck process", meaning: "A random path that is pulled back to a usual level, the harder the further away it is, with luck of constant size." },
    { id: "mean-reversion", term: "Mean reversion", meaning: "The tendency of a quantity to come back to a usual level after it has moved away." },
    { id: "speed-of-return", term: "Speed of return", meaning: "The share of a gap that is closed per year, at the present speed. After ln 2 divided by this number, half of the gap is gone on average." },
  ],
  formulas: [
    { name: "Ornstein-Uhlenbeck process", tex: "dX = \\kappa(\\theta - X)\\,dt + \\sigma\\,dB", says: "Pull towards θ with speed κ, luck of constant size σ." },
    { name: "Mean and variance under a pull", tex: "\\mathbb E[X_t] = \\theta + (x_0-\\theta)e^{-\\kappa t}, \\qquad \\operatorname{Var}(X_t) = \\frac{\\sigma^2}{2\\kappa}\\bigl(1 - e^{-2\\kappa t}\\bigr)", says: "The gap shrinks by a constant factor. The spread grows and stops at σ/√(2κ)." },
    { name: "Half-life of a gap", tex: "h = \\frac{\\ln 2}{\\kappa}", says: "Time until half of a gap is gone on average. It is not the time until the gap is closed." },
    { name: "Exact step of the Ornstein-Uhlenbeck process", tex: "X_{t+\\Delta} = \\theta + e^{-\\kappa\\Delta}(X_t - \\theta) + \\sigma\\sqrt{\\frac{1 - e^{-2\\kappa\\Delta}}{2\\kappa}}\\;Z", says: "Exact for every Δ. It is an AR(1) with φ = e^{−κΔ}." },
    { name: "Error of a measured speed of return", tex: "\\operatorname{SE}(\\hat\\kappa) \\approx \\sqrt{\\frac{2\\kappa}{T}}, \\qquad \\text{bias} \\approx +\\frac{4}{T}", says: "T is the length of the record in years. For a record of many half-lives with a constant level that is estimated too. More data within the same years do not help." },
  ],
};
