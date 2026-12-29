import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "boat-in-the-fog", title: "A boat in the fog", line: "The search area widens like a square root, shrinks to a point when somebody sees the boat, and starts again." },
    { slug: "same-bell-other-paths", title: "Same bell, different paths", line: "At every single moment two processes look the same. Their paths have nothing in common." },
    { slug: "the-part-they-share", title: "The part they share", line: "Slide one moment towards another. The shared history grows, and the correlation with it." },
  ],
  terms: [
    { id: "increment", term: "Increment", meaning: "The move of a process over a span of time: its value at the end minus its value at the start." },
    { id: "gaussian-process", term: "Gaussian process", meaning: "A random path for which every weighted sum of finitely many of its values is normal. Its means and covariances then say everything about the values at any set of times." },
    { id: "covariance-function", term: "Covariance function", meaning: "The covariance of the values of a process at two times, as a function of the two times. For Brownian motion it is the smaller time." },
  ],
  formulas: [
    { name: "Covariance of Brownian motion", tex: "\\operatorname{Cov}(B_s, B_t) = \\min(s,t)", says: "Two values of one path share the time up to the earlier one, and that shared time is their covariance." },
    { name: "Correlation of two moments", tex: "\\operatorname{Corr}(B_s, B_t) = \\sqrt{s/t} \\quad (0 < s \\le t)", says: "Close to 1 when the two times are close in proportion. It fades slowly." },
    { name: "Variance of a weighted sum", tex: "\\operatorname{Var}\\Bigl(\\sum_i w_i B_{t_i}\\Bigr) = \\sum_{i,j} w_i w_j \\min(t_i, t_j)", says: "The rule for any contract or cost that depends on one path at several times." },
  ],
};
