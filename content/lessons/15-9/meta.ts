import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "line-on-a-pivot", title: "A line on a pivot", line: "Three bills fix the price of a usual job, and leave the fee open." },
    { slug: "valley-of-good-fits", title: "The valley of good fits", line: "The parameters wander far, and the fitted curve hardly moves." },
    { slug: "fit-with-a-memory", title: "A fit with a memory", line: "A penalty on change makes the pull calm, and late." },
  ],
  terms: [
    { id: "calibration", term: "Calibration", meaning: "Choosing the parameters of a pricing model so that its prices come close to the quoted ones." },
    { id: "flat-valley", term: "Flat valley", meaning: "A long line of parameter sets that all fit the quotes almost equally well." },
    { id: "soft-direction", term: "Soft direction", meaning: "A change of several parameters together that hardly moves the fitted quotes. Small errors in the quotes move the fit far along it." },
    { id: "calibration-weights", term: "Weights of a fit", meaning: "How much each quote counts in the sum of squared misses. One over the squared error of the quote is the usual choice." },
    { id: "regularisation", term: "Regularisation", meaning: "A cost added to a fit for parameters far from a reference, such as yesterday's. It gives calmer parameters for a small bias." },
  ],
  formulas: [
    { name: "Weighted fit", tex: "\\min_p\\sum_i\\Bigl(\\frac{m_i(p)-y_i}{s_i}\\Bigr)^2", says: "p: the parameters. m: what the model says for quote i. y: the quote. s: the typical error of that quote." },
    { name: "Error along a direction", tex: "\\hat\\delta = \\sum_j\\frac{z_j}{\\sqrt{\\lambda_j}}\\,v_j", says: "For errors so small that the model is almost linear. v: the directions of the curvature matrix, λ its eigenvalues, z: uncorrelated draws with spread 1. The fitted quotes move by one unit along each direction, however soft it is." },
    { name: "Penalty that fits a typical change", tex: "\\mu = \\frac{1}{r^2}", says: "r: the typical distance between the reference and the truth, for example the change of a day." },
    { name: "Total variance with a pull", tex: "w(T) = \\theta T + (v_0-\\theta)\\frac{1-e^{-\\kappa T}}{\\kappa}", says: "v₀: today's variance, θ: the long run, κ: the pull. For short expiries only the product κ(θ − v₀) can be seen." },
  ],
};
