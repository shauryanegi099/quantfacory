import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "thin-slices", title: "Cut the night into slices", line: "Thinner and thinner slices of time, each with a tiny chance, and the Poisson distribution appears." },
    { slug: "no-memory", title: "Ten failures later", line: "Take out those who succeeded early, slide the rest back, and see whether waiting has helped." },
    { slug: "orders-a-minute", title: "A trading day of orders", line: "Random orders hit a system with a fixed capacity, first at a steady rate and then with a busy open and close." },
  ],
  terms: [
    { id: "bernoulli", term: "Bernoulli variable", meaning: "The result of one try: 1 with probability p, 0 otherwise." },
    { id: "binomial", term: "Binomial distribution", meaning: "The number of successes in a fixed number of independent tries with the same chance." },
    { id: "geometric", term: "Geometric distribution", meaning: "The number of independent tries up to and including the first success." },
    { id: "poisson", term: "Poisson distribution", meaning: "The number of events in a stretch of time, when they come independently at a steady rate. Its average and its variance are equal." },
    { id: "memoryless", term: "Memoryless", meaning: "Having waited already tells you nothing about how much longer it will take. Counted in tries, only the geometric distribution is like this, and in continuous time only the exponential." },
    { id: "rate", term: "Rate", meaning: "The expected number of events per unit of time, such as 3 orders a minute." },
    { id: "overdispersion", term: "Overdispersion", meaning: "Counts that vary more than a Poisson model allows. Their variance is larger than their average." },
  ],
  formulas: [
    { name: "Binomial", tex: "\\mathbb P(X = k) = \\binom nk p^k (1-p)^{n-k}, \\qquad \\mathbb E[X] = np, \\quad \\operatorname{Var}(X) = np(1-p)", says: "Successes in n independent tries, each with chance p." },
    { name: "Geometric", tex: "\\mathbb P(X = k) = (1-p)^{k-1}p, \\qquad \\mathbb E[X] = \\frac1p", says: "Tries up to and including the first success." },
    { name: "No memory", tex: "\\mathbb P(X > m + k \\mid X > m) = \\mathbb P(X > k)", says: "After m failures, the wait starts anew." },
    { name: "Poisson", tex: "\\mathbb P(N = k) = e^{-\\lambda}\\frac{\\lambda^k}{k!}, \\qquad \\mathbb E[N] = \\operatorname{Var}(N) = \\lambda", says: "Events at a steady rate, with λ (lambda) expected in the stretch you look at." },
    { name: "Many tries, small chance", tex: "\\text{binomial}(n, \\lambda/n) \\;\\longrightarrow\\; \\text{Poisson}(\\lambda) \\quad (n \\to \\infty)", says: "Why rare events with many chances to happen are counted by a Poisson distribution." },
  ],
};
