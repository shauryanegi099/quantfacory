import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "weeks-of-calls", title: "Twenty-four weeks at the fire station", line: "Calls that fall at random come in clumps. Calls that keep their distance only look random." },
    { slug: "two-kinds-of-calls", title: "Sorting the calls", line: "Split one random stream into two, and neither stream knows anything about the other." },
    { slug: "jumps-over-a-horizon", title: "All or nothing, or a bell", line: "Two jumps a year: over a week almost nothing happens, over ten years the bell curve returns." },
  ],
  terms: [
    { id: "poisson-process", term: "Poisson process", meaning: "Events that come at a steady average rate, where what happens in one stretch of time says nothing about any other stretch." },
    { id: "counting-process", term: "Counting process", meaning: "The number of events so far, followed over time. It stays flat and goes up by one at each event." },
    { id: "independent-increments", term: "Independent increments", meaning: "What happens in one stretch of time tells you nothing about any stretch that does not overlap it." },
    { id: "thinning", term: "Thinning", meaning: "Sorting random events into kinds by an independent coin toss. Each kind is again a Poisson process, and the kinds are independent." },
    { id: "compound-poisson", term: "Compound Poisson process", meaning: "The running total of random amounts that arrive at the times of a Poisson process, such as claims or price jumps." },
    { id: "compensator", term: "Compensator", meaning: "The part of a process that you can expect in advance, such as rate times time for a count. Take it away and the average change is zero: a fair game is left." },
    { id: "self-exciting", term: "Self-exciting process", meaning: "Events that make further events more likely for a while, such as aftershocks." },
  ],
  formulas: [
    { name: "Poisson process", tex: "N_{t+s} - N_t \\sim \\text{Poisson}(\\lambda s), \\qquad \\mathbb E[N_t] = \\operatorname{Var}(N_t) = \\lambda t", says: "The count in a stretch depends only on its length s. Counts in stretches that do not overlap are independent." },
    { name: "Waiting times", tex: "\\mathbb P(\\text{gap} > t) = e^{-\\lambda t}", says: "The gaps between events are independent and exponential with mean 1/λ." },
    { name: "Where the events fall", tex: "\\mathbb P(\\text{all gaps} > d \\mid N_T = n) = \\Bigl(1 - \\frac{(n-1)\\,d}{T}\\Bigr)^n", says: "Given their number, the times are independent uniform draws. For (n − 1)d ≤ T." },
    { name: "Sorting events into kinds", tex: "\\lambda_1 = p\\,\\lambda, \\qquad \\lambda_2 = (1-p)\\,\\lambda", says: "If each event is of the first kind with chance p, both kinds are Poisson processes, independent of each other." },
    { name: "Compound Poisson process", tex: "X_t = \\sum_{i=1}^{N_t} J_i, \\qquad \\mathbb E[X_t] = \\lambda t\\,\\mathbb E[J], \\quad \\operatorname{Var}(X_t) = \\lambda t\\,\\mathbb E[J^2]", says: "The variance uses the average square of a jump, and not its variance." },
  ],
};
