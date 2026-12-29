import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "own-name", title: "Who draws their own name?", line: "Names in a hat, round after round, and an average that never depends on the number of people." },
    { slug: "balance-point", title: "The point where it balances", line: "A beam tips until its support stands at the average, where the squared distances are smallest." },
    { slug: "good-limit", title: "Same average, very different years", line: "Bad days fall evenly or in clusters. The average count stays, and the spread does not." },
  ],
  terms: [
    { id: "indicator", term: "Indicator", meaning: "A random variable that is 1 if an event happens and 0 if not. Its expected value is the probability of the event." },
    { id: "linearity", term: "Linearity of expectation", meaning: "The expected value of a sum is the sum of the expected values, whether or not the parts depend on each other." },
    { id: "risk-limit-breach", term: "Breach", meaning: "A day on which the loss is larger than the risk limit. With a correct 99% limit, 1 day in 100 is a breach on average." },
    { id: "clustering", term: "Clustering", meaning: "Events that come in groups, such as large losses in a wild month. It leaves the average count alone and widens its spread." },
    { id: "newsvendor", term: "Newsvendor problem", meaning: "How much to stock when demand is random and leftovers are worth nothing. The best amount depends on the whole distribution of demand, not only on its average." },
  ],
  formulas: [
    { name: "Expected value", tex: "\\mathbb E[X] = \\sum_x x\\,p(x) \\qquad\\text{or}\\qquad \\int x f(x)\\,dx", says: "Every value, weighted with its probability." },
    { name: "Expected value of a function", tex: "\\mathbb E[g(X)] = \\sum_x g(x)\\,p(x)", says: "First apply g to each value, then average. In general it is not g of the average." },
    { name: "Linearity", tex: "\\mathbb E[aX + bY] = a\\,\\mathbb E[X] + b\\,\\mathbb E[Y]", says: "Always true when both averages exist. X and Y may depend on each other." },
    { name: "Indicator", tex: "\\mathbb E[\\mathbf 1_A] = \\mathbb P(A), \\qquad \\operatorname{Var}(\\mathbf 1_A) = p(1-p)", says: "A probability is the average of a yes or no question. Here p is the probability of A." },
    { name: "Variance", tex: "\\operatorname{Var}(X) = \\mathbb E\\bigl[(X-\\mu)^2\\bigr] = \\mathbb E[X^2] - \\mu^2", says: "The average squared distance from the average. Its square root is the standard deviation." },
    { name: "Scaling and shifting", tex: "\\operatorname{Var}(aX + b) = a^2 \\operatorname{Var}(X)", says: "A shift does nothing. Doubling a position doubles the standard deviation." },
    { name: "Sum of independent parts", tex: "\\operatorname{Var}(X + Y) = \\operatorname{Var}(X) + \\operatorname{Var}(Y)", says: "Needs independence, or at least no covariance (lesson 2.8). The average of a sum needs neither." },
  ],
};
