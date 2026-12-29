import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "three-copies-one-noise", title: "Three copies of one path", line: "The exact path, Euler's copy and Milstein's copy get the same luck. Beside them the misses line up, each on its own slope." },
    { slug: "copy-or-crowd", title: "The copy and the crowd", line: "Each path of a simulation may be wrong while their average is right. Replace the luck by coin flips, and it becomes extreme." },
    { slug: "spend-the-budget", title: "Fine steps or many paths?", line: "Forty desks get the same number of random numbers to spend. Both the careful ones and the hasty ones do badly." },
  ],
  terms: [
    { id: "strong-error", term: "Strong error", meaning: "The average distance between a simulated path and the true path that has the same luck, at the final time." },
    { id: "weak-error", term: "Weak error", meaning: "The distance between the average of a quantity over simulated paths and its true average." },
    { id: "milstein-scheme", term: "Milstein scheme", meaning: "Euler's rule for random paths with one more term, ½ b b′ (ΔB² − h), which removes the largest part of the miss of each step." },
    { id: "discretisation-error", term: "Discretisation error", meaning: "The part of an error that comes from steps of finite length. More paths do not make it smaller." },
  ],
  formulas: [
    { name: "Milstein scheme", tex: "\\begin{aligned} \\hat X_{t+h} ={}& \\hat X_t + a\\,h + b\\,\\Delta B \\\\ &+ \\tfrac12\\,b\\,b'\\,(\\Delta B^2 - h) \\end{aligned}", says: "a, b and the slope b′ are taken at the start of the step. In one dimension. Without the last term it is Euler's rule." },
    { name: "Strong and weak error", tex: "\\mathbb E\\,\\lvert\\hat X_T - X_T\\rvert, \\qquad \\bigl\\lvert\\mathbb E[g(\\hat X_T)] - \\mathbb E[g(X_T)]\\bigr\\rvert", says: "The average of the misses, and the miss of the average. For the first, both paths have the same Brownian motion." },
    { name: "Orders of the two schemes", tex: "\\text{Euler: } h^{1/2} \\text{ strong}, \\ h \\text{ weak} \\qquad \\text{Milstein: } h \\text{ strong}, \\ h \\text{ weak}", says: "For smooth push and luck with the usual growth conditions. For constant luck the two schemes are the same." },
    { name: "Error of a simulated price", tex: "\\sqrt{(c\\,h)^2 + s^2/N}", says: "Weak error of order one plus sampling error of N paths, whose payments have standard deviation s." },
    { name: "Best step for a fixed budget", tex: "h^3 = \\frac{s^2\\,T}{2\\,c^2\\,C}", says: "C is the total number of steps, N·T/h. At the best split the sampling variance is twice the squared weak error." },
  ],
};
