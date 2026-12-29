import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "events-that-cause-events", title: "Events that cause events", line: "One order a minute comes by itself, and each calls 0.8 others. That makes five a minute, in bursts." },
    { slug: "a-family-of-orders", title: "A family of orders", line: "One order and all that follows from it, as a tree. Most families have one member, and a few are very large." },
    { slug: "closer-to-one-child", title: "Closer to one child", line: "The average stays at 50 orders in ten minutes. The spread grows from 7 to 86 while the number of children goes to 0.95." },
  ],
  terms: [
    { id: "hawkes-process", term: "Hawkes process", meaning: "Events in time where each event makes further events more likely for a while." },
    { id: "intensity", term: "Intensity", meaning: "The rate at which events come right now, given everything that has happened so far." },
    { id: "branching-ratio", term: "Branching ratio", meaning: "How many further events one event causes directly, on average. Below 1 every chain of events dies out." },
    { id: "self-excitation", term: "Self-excitation", meaning: "The property that events raise the rate of further events of the same kind." },
  ],
  formulas: [
    { name: "Rate of a Hawkes process", tex: "\\lambda_t = \\mu + \\sum_{t_i < t}\\alpha\\,e^{-\\beta(t - t_i)}", says: "μ is the rate of events that come by themselves. Each event lifts the rate by α, and the lift dies out at speed β." },
    { name: "Children and average rate", tex: "n = \\frac\\alpha\\beta, \\qquad \\bar\\lambda = \\frac{\\mu}{1 - n}", says: "One event has n children and a family of 1/(1 − n) members on average. Needs n < 1." },
    { name: "Clumping of the counts", tex: "\\frac{\\operatorname{Var}N_t}{\\mathbb E N_t} \\to \\frac{1}{(1-n)^2}", says: "For long periods. For a Poisson process the ratio is 1. With n = 0.8 it is 25, a spread 5 times as large." },
    { name: "Likelihood of event times", tex: "\\ln L = \\sum_i\\ln\\lambda_{t_i} - \\int_0^T\\lambda_t\\,dt", says: "The rate at the moments when something happened, minus the number of events that were expected in all." },
  ],
};
