import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "score-on-the-door", title: "The score on the kitchen door", line: "Two equal players, a thousand games, and one of them is often ahead for most of it." },
    { slug: "edge-against-luck", title: "Edge against luck", line: "Skill grows with the number of games, luck only with its square root. Watch where they cross." },
    { slug: "steps-that-remember", title: "Steps that remember", line: "Let each step copy or undo the last one, and the square-root rule breaks." },
  ],
  terms: [
    { id: "random-walk", term: "Random walk", meaning: "A path built by adding up independent random steps. In the simple random walk each step is one up or one down." },
    { id: "random-process", term: "Random process", meaning: "A random quantity that is followed over time, such as a score after each game. Also called a stochastic process." },
    { id: "recurrent", term: "Recurrent", meaning: "Certain to come back to where it was, again and again, however far away it has been." },
    { id: "arcsine-law", term: "Arcsine law", meaning: "In a long fair game, the share of time that one side leads is most often close to 0% or to 100%, and rarely close to one half." },
    { id: "square-root-rule", term: "Square-root-of-time rule", meaning: "Independent moves with the same spread add up to a typical move that grows with the square root of the time." },
    { id: "variance-ratio", term: "Variance ratio", meaning: "The variance of moves over k days, divided by k times the variance of one-day moves. It is 1 for a random walk." },
  ],
  formulas: [
    { name: "Simple random walk", tex: "S_n = X_1 + \\cdots + X_n, \\qquad \\mathbb P(X_i = 1) = p, \\quad \\mathbb P(X_i = -1) = q = 1-p", says: "Independent steps of one up or one down, added up from 0." },
    { name: "Average and variance of a walk", tex: "\\mathbb E[S_n] = n(p-q), \\qquad \\operatorname{Var}(S_n) = 4pq\\,n", says: "The known part grows with n, the random part with the square root of n. For a fair walk the standard deviation is √n." },
    { name: "Chance of being level", tex: "u_{2m} = \\mathbb P(S_{2m} = 0) = \\binom{2m}{m}\\frac{1}{4^m} \\approx \\frac{1}{\\sqrt{\\pi m}}", says: "For a fair walk, after 2m steps. After an odd number of steps it is never level." },
    { name: "Average number of ties", tex: "\\sum_{k=1}^{m} u_{2k} = (2m+1)\\,u_{2m} - 1 \\approx 2\\sqrt{m/\\pi}", says: "In the first 2m steps of a fair walk. About 24 in 1,000." },
    { name: "Arcsine law", tex: "\\mathbb P(\\text{share of time in the lead} \\le x) \\longrightarrow \\frac{2}{\\pi}\\arcsin\\sqrt{x}", says: "For a fair walk. Leading nearly always or nearly never is more likely than leading half the time." },
  ],
};
