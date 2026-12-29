import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "paths-never-move", title: "The paths never move", line: "Weights come on, low paths grow bright, high ones fade, and the average line tilts until the drift is gone." },
    { slug: "two-worlds-part", title: "How long until the two worlds part?", line: "One world has a drift and the other has none. Watching a single path, it takes a lifetime to tell which one you are in." },
    { slug: "variance-counted-twice", title: "One variance for each path, two averages", line: "Both worlds agree on the variance of every single year, and still expect different variances." },
  ],
  terms: [
    { id: "girsanov", term: "Girsanov's theorem", meaning: "If paths get the right weights, a Brownian motion with a drift becomes one without, on a finite period. The paths and their volatility stay as they are." },
    { id: "novikov", term: "Novikov's condition", meaning: "A test on the size of a drift that is enough for Girsanov's weights to average 1. It is not necessary." },
    { id: "density-process", term: "Density process", meaning: "The weight of a path as far as it is known at each moment: the best guess, under the old probabilities, of its final weight." },
    { id: "variance-risk-premium", term: "Variance risk premium", meaning: "The gap between the average realised variance under the pricing probabilities and under the real ones. Which one is subtracted from which differs between authors." },
    { id: "expected-variance", term: "Expected variance", meaning: "The average of the realised variance over a coming period. It depends on the probabilities used, while the realised variance of each path does not." },
  ],
  formulas: [
    { name: "Girsanov's weight", tex: "L_T = \\exp\\Bigl(-\\int_0^T\\theta_t\\,dB_t - \\frac12\\int_0^T\\theta_t^2\\,dt\\Bigr), \\quad B^{\\mathbb Q}_t = B_t + \\int_0^t\\theta_s\\,ds", says: "If the weights average 1 under P, then B^Q is a Brownian motion under Q, up to the finite time T." },
    { name: "Novikov's condition", tex: "\\mathbb E^{\\mathbb P}\\Bigl[\\exp\\Bigl(\\frac12\\int_0^T\\theta_t^2\\,dt\\Bigr)\\Bigr] < \\infty", says: "Enough for the weights to average 1, and not necessary." },
    { name: "What happens to a price", tex: "dX = a\\,dt + b\\,dB \\;=\\; (a - b\\,\\theta)\\,dt + b\\,dB^{\\mathbb Q}", says: "The drift changes by b θ. The volatility b does not." },
    { name: "Expected variance in two worlds", tex: "\\mathbb E^{\\mathbb Q}[V] - \\mathbb E^{\\mathbb P}[V] = \\operatorname{Cov}^{\\mathbb P}(L_T, V)", says: "For the realised variance V of a path, if both averages and the covariance are finite. It is 0 if V is not random." },
  ],
};
