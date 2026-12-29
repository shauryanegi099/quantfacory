import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "wool-from-sheep", title: "What the sheep know about the wool", line: "Five farms were too large. A known number of sheep repairs the estimate of the wool." },
    { slug: "path-and-mirror", title: "Each path and its mirror image", line: "For a call the luck of the two halves cancels. For a straddle it adds up." },
    { slug: "send-the-paths", title: "Send the paths where the money is", line: "Only 1.4% of the paths pay. Move the bell, weight the payoffs, and 101 times fewer paths will do." },
  ],
  terms: [
    { id: "variance-reduction", term: "Variance reduction", meaning: "Changing a simulation so that one result spreads less, while the average stays the same. The same range then needs fewer paths." },
    { id: "antithetic-pair", term: "Antithetic pair", meaning: "A path and its mirror image, made from the same normal numbers with the signs turned round." },
    { id: "control-variate", term: "Control variate", meaning: "A second quantity on the same paths whose exact average is known. Its error, seen on these paths, is used to correct the payoff." },
  ],
  formulas: [
    { name: "Mirrored pair", tex: "\\operatorname{Var}\\Bigl(\\frac{X + X'}2\\Bigr) = \\frac{s^2}{2}\\,(1 + \\rho)", says: "Two independent payoffs give s²/2. The mirror helps only if the two payoffs have a negative correlation." },
    { name: "Control variate", tex: "X - c^*\\,(Y - \\mathbb E[Y]), \\qquad c^* = \\frac{\\operatorname{Cov}(X, Y)}{\\operatorname{Var}(Y)}", says: "Take the luck that the control shows out of the payoff." },
    { name: "What a control saves", tex: "\\operatorname{Var} = (1 - \\rho^2)\\,s^2", says: "The share of the paths that is still needed with the best coefficient." },
    { name: "Moved bell", tex: "\\mathbb E\\bigl[h(Z)\\bigr] = \\mathbb E\\bigl[h(Z + \\theta)\\,e^{-\\theta Z - \\theta^2/2}\\bigr]", says: "Draw around θ in the place of 0 and give each draw its weight." },
  ],
};
