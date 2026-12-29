import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "herd-follows-a-rule", title: "A herd that follows a rule", line: "The rule knows only how many deer there are today. A push and some luck, step after step, make a path." },
    { slug: "same-noise-finer-steps", title: "The same noise, read more and more finely", line: "One rule settles on one path. For the other, the distance settles and the side of the street never does." },
    { slug: "path-leaves-the-page", title: "A path that leaves the page", line: "A rule that pushes harder the higher it gets. Some paths are at infinity before the year is over." },
  ],
  terms: [
    { id: "sde", term: "Stochastic differential equation", meaning: "A rule for the next small move of a random path: a part that can be planned on, times the time, plus a part that measures the luck, times a small Brownian move." },
    { id: "strong-solution", term: "Strong solution", meaning: "A path worked out from the given noise and the starting value alone, by following the rule." },
    { id: "weak-solution", term: "Weak solution", meaning: "A path together with some noise of its own that fit the rule. It fixes the probabilities, and the given noise need not determine the path." },
    { id: "pathwise-uniqueness", term: "Pathwise uniqueness", meaning: "Two solutions with the same noise and the same start are the same path, with probability 1." },
    { id: "uniqueness-in-law", term: "Uniqueness in law", meaning: "All solutions with the same start have the same probabilities, although their paths may differ." },
    { id: "lipschitz", term: "Lipschitz condition", meaning: "Two inputs that lie close together give outputs that lie close together: the gap grows by at most a fixed factor." },
    { id: "linear-growth", term: "Linear growth condition", meaning: "The size of a function stays below some straight line. For an equation it keeps the solution from running off to infinity." },
    { id: "explosion", term: "Explosion", meaning: "The path of an equation reaches infinity at a finite time, and the equation says nothing about what comes after." },
  ],
  formulas: [
    { name: "Stochastic differential equation", tex: "dX_t = a(t, X_t)\\,dt + b(t, X_t)\\,dB_t, \\qquad X_0 = x_0", says: "Short for X = x₀ + ∫ a ds + ∫ b dB. The push a and the luck b read the time and the value of now." },
    { name: "Lipschitz condition", tex: "|a(t,x) - a(t,y)| + |b(t,x) - b(t,y)| \\le K\\,|x - y|", says: "For all x, y and all t up to T, with one constant K. It gives uniqueness." },
    { name: "Linear growth condition", tex: "|a(t,x)| + |b(t,x)| \\le K\\,(1 + |x|)", says: "Together with the Lipschitz condition it gives exactly one strong solution. Both are sufficient and not necessary." },
    { name: "Average herd with luck", tex: "\\mathbb E[X_\\infty] = K\\Bigl(1 - \\frac{\\sigma^2}{2r}\\Bigr)", says: "Long-run average of dX = rX(1 − X/K) dt + σX dB, for σ² < 2r. Luck with mean zero lowers it." },
  ],
};
