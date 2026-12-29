import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "two-pasts-one-present", title: "Two pasts, one present", line: "One machine crept up, the other came down, and today they stand at the same point. Whose future is higher?" },
    { slug: "which-of-these-is-fair", title: "Which of these is fair?", line: "Freeze a path, let its futures burst out, and see which quantities keep their average." },
    { slug: "few-carry-the-average", title: "Few carry the average", line: "The average stays at 1 for ever, while almost every path sinks towards 0." },
  ],
  terms: [
    { id: "markov-property", term: "Markov property", meaning: "Once you know the present value, the past tells you nothing more about the future." },
    { id: "transition-density", term: "Transition density", meaning: "The density of the later value, given the value now." },
    { id: "exponential-martingale", term: "Exponential martingale", meaning: "The exponential of a Brownian path with a correction in the exponent that keeps its average level." },
  ],
  formulas: [
    { name: "Markov property of Brownian motion", tex: "\\mathbb E[f(B_t) \\mid \\mathcal F_s] = \\int f(y)\\, p(t-s, B_s, y)\\,dy", says: "For s < t. Of the whole past, only the present value enters." },
    { name: "Transition density", tex: "p(u, x, y) = \\frac{1}{\\sqrt{2\\pi u}}\\; e^{-(y-x)^2/(2u)}", says: "Normal, with mean x (now) and variance u (the time ahead)." },
    { name: "The three key martingales", tex: "B_t, \\qquad B_t^2 - t, \\qquad e^{\\sigma B_t - \\sigma^2 t/2}", says: "For every σ. They describe the average, the spread and, all together, the whole distribution." },
  ],
};
