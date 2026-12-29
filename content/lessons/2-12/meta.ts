import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "markov-budget", title: "How many can be late?", line: "Push as many calls as you can past a line without moving the average." },
    { slug: "jensen-gap", title: "The average of a curve", line: "Spread two values apart, and the average outcome lifts off the outcome of the average." },
    { slug: "tail-caps", title: "What a standard deviation can promise", line: "Four shapes with one spread, and the cap that none of them can pass." },
  ],
  terms: [
    { id: "markov-inequality", term: "Markov's inequality", meaning: "For a quantity that is never negative: the chance of reaching a level is at most the average divided by that level." },
    { id: "chebyshev-inequality", term: "Chebyshev's inequality", meaning: "Whatever the shape, the chance of landing k or more standard deviations from the mean is at most 1 in k squared." },
    { id: "cantelli-inequality", term: "Cantelli's inequality", meaning: "Chebyshev for one side only: the chance of landing k or more standard deviations above the mean is at most 1 in 1 + k squared." },
    { id: "convex", term: "Convex", meaning: "Curved upwards, like a bowl. A straight line between two points of the graph never passes below the graph." },
    { id: "concave", term: "Concave", meaning: "Curved downwards, like a hill. The mirror image of convex." },
    { id: "jensen-inequality", term: "Jensen's inequality", meaning: "For a convex function, the average of the outcomes is at least the outcome of the average. For a concave one it is at most that." },
    { id: "time-value", term: "Time value", meaning: "The part of an option's price above what it would pay at the forward price. It is the value of not knowing where the price will end. Many people measure it from today's price instead." },
  ],
  formulas: [
    { name: "Markov's inequality", tex: "\\mathbb P(X \\ge a) \\le \\frac{\\mathbb E[X]}{a}", says: "Needs X never negative and a above zero. Nothing else." },
    { name: "Cantelli's inequality", tex: "\\mathbb P(X \\ge \\mu + k\\sigma) \\le \\frac{1}{1+k^2}", says: "The one-sided cap, for k above zero and any shape with that mean and spread. Used for a loss limit without a model." },
    { name: "Jensen's inequality", tex: "f\\bigl(\\mathbb E[X]\\bigr) \\le \\mathbb E\\bigl[f(X)\\bigr] \\quad\\text{for convex } f", says: "Turn the sign round for a concave function. Equal only if f is a straight line over the whole range of X." },
    { name: "Size of the Jensen gap", tex: "\\mathbb E[f(X)] - f(\\mu) \\approx \\tfrac12 f''(\\mu)\\,\\sigma^2", says: "Half the curvature times the variance. Good for small spreads and smooth f." },
  ],
};
