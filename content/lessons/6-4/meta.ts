import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "twenty-hikes-one-clock", title: "Twenty hikes, one clock", line: "Twenty walks with nothing in common. The squares of their ups and downs all add up to the time." },
    { slug: "too-close-to-see", title: "Too close to see", line: "Measure volatility from prices that lie closer and closer together. At first it gets better. Then it goes badly wrong." },
  ],
  terms: [
    { id: "total-variation", term: "Total variation", meaning: "The total distance a path travels up and down, found with ever finer steps. For a Brownian path it is infinite over any span of time." },
    { id: "mesh", term: "Mesh", meaning: "The length of the longest piece when a span of time is cut into pieces." },
    { id: "mean-square", term: "Convergence in mean square", meaning: "The average squared distance from the limit goes to 0. It implies convergence in probability." },
    { id: "realised-variance", term: "Realised variance", meaning: "The sum of the squared log returns of a price over a period. Divided by the length of the period, its root is the realised volatility." },
    { id: "bid-ask-bounce", term: "Bid-ask bounce", meaning: "Trades happen a little above or a little below the fair price, depending on who was in a hurry. The price jumps back and forth without any news." },
  ],
  formulas: [
    { name: "Quadratic variation of Brownian motion", tex: "\\sum_{i}\\bigl(B_{t_i}-B_{t_{i-1}}\\bigr)^2 \\;\\longrightarrow\\; t", says: "In mean square, for cuts of [0, t] chosen in advance, when the longest piece shrinks to 0. The limit is the time and not random." },
    { name: "Error with n equal pieces", tex: "t\\,\\sqrt{2/n}", says: "Standard deviation of the sum of squares. For the volatility measured from it, the relative error is about 1/√(2n)." },
    { name: "Rules for small moves", tex: "(dB)^2 = dt, \\qquad dB\\,dt = 0, \\qquad (dt)^2 = 0", says: "Short for statements about sums over fine cuts. They are the reason for the extra term in Itô's lemma." },
    { name: "Realised volatility", tex: "\\hat\\sigma = \\sqrt{\\frac1T\\sum_{i=1}^{n} r_i^2}", says: "r are log returns that cover a period of T years. No average is subtracted." },
  ],
};
