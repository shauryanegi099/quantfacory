import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "which-lake", title: "Which lake fits the catch?", line: "Try every size of the lake. The one that makes your catch most likely is the estimate, and the width of the peak is the error." },
    { slug: "a-long-ridge", title: "A long ridge", line: "Fat tails with a small scale or thinner tails with a large one: one year of returns cannot tell, and the rare loss differs by a factor of 2." },
    { slug: "a-peak-at-the-edge", title: "A peak at the edge", line: "200 loans and no failure. The best estimate is zero, and everything up to about 1% fits almost as well." },
  ],
  terms: [
    { id: "score", term: "Score", meaning: "The slope of the log-likelihood in the parameter. At the best value it is zero." },
    { id: "fisher-information", term: "Fisher information", meaning: "How sharply one observation bends the log-likelihood on average. The more of it, the smaller the error of the estimate." },
    { id: "likelihood-range", term: "Likelihood range", meaning: "All parameter values whose log-likelihood is at most 1.92 below the best. If the model is right and the sample is large, it holds the truth in about 95% of cases." },
  ],
  formulas: [
    { name: "Maximum likelihood", tex: "\\hat\\theta = \\arg\\max_\\theta \\sum_{i=1}^{n} \\log f(x_i;\\theta)", says: "For independent observations with density f. The data are fixed, and the parameter moves." },
    { name: "Error of the estimate", tex: "\\operatorname{SE}(\\hat\\theta) \\approx \\frac{1}{\\sqrt{-\\ell''(\\hat\\theta)}}", says: "A sharp peak means a small error. Needs a large sample, a right model and a true value that is not at the edge." },
    { name: "Likelihood range", tex: "\\ell(\\hat\\theta) - \\ell(\\theta) \\le 1.92", says: "Holds the truth in about 95% of large samples, for one parameter, if the model is right and the truth is not at the edge. For several parameters, maximise over the others first." },
    { name: "Rate of arrivals", tex: "\\hat\\lambda = \\frac{n}{T}, \\quad \\operatorname{SE} \\approx \\frac{\\hat\\lambda}{\\sqrt n}", says: "n events in the time T, if they come independently at a constant rate. The error of the rate in percent depends on the number of events, not on the time." },
    { name: "Centre of a Student t", tex: "\\operatorname{SE} \\approx \\frac{s}{\\sqrt n}\\sqrt{\\frac{\\nu+3}{\\nu+1}}", says: "For the maximum likelihood estimate of the centre from n independent draws with scale s. The plain average has the larger error with ν/(ν−2) under the root, for ν above 2." },
  ],
};
