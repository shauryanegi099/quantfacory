import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "doubling-trap", title: "A thousand small wins, and one collapse", line: "Double the stake after each loss. A ladder of small gains climbs for months, until one evening takes it all back." },
    { slug: "one-more-round", title: "One more round", line: "Stop when you are one ahead. A balance shows where the losses go, and how they slip away if play never ends." },
    { slug: "faster-clock", title: "A faster clock, the same chance", line: "Will the price touch 125 before 90? Double the volatility, and watch the chance stay where it was." },
  ],
  terms: [
    { id: "stopping-time", term: "Stopping time", meaning: "A random moment that you recognise when it comes, using only what is known by then." },
    { id: "stopped-process", term: "Stopped process", meaning: "A process that keeps its value from a stopping time on." },
    { id: "optional-stopping", term: "Optional stopping theorem", meaning: "Conditions under which a martingale has, at a stopping time, the same average as at the start." },
    { id: "doubling-strategy", term: "Doubling strategy", meaning: "Doubling the stake after each loss, so that the first win makes up for everything. It needs credit without limit." },
    { id: "uniformly-integrable", term: "Uniformly integrable", meaning: "A family of quantities whose far-out parts carry little of the average, for all members at once. It rules out that mass escapes to infinity." },
  ],
  formulas: [
    { name: "Stopping time", tex: "\\{T \\le n\\} \\in \\mathcal F_n \\quad\\text{for every } n", says: "At time n you know whether T has come." },
    { name: "Stopped martingale", tex: "\\mathbb E[M_{T \\wedge n}] = \\mathbb E[M_0]", says: "For a martingale M, any stopping time T and any fixed n. T ∧ n is the smaller of the two." },
    { name: "Optional stopping", tex: "\\mathbb E[M_T] = \\mathbb E[M_0]", says: "If T is certain to come and one of these holds: T ≤ N for a fixed N; or |M| stays below a fixed number up to T; or E[T] is finite and the steps up to T stay below a fixed number." },
    { name: "Doubling with a limit of m losses", tex: "\\mathbb E[G] = 1 - (2q)^m", says: "q is the chance to lose a round. You gain 1 with chance 1 − q^m and lose 2^m − 1 with chance q^m." },
    { name: "High level first", tex: "\\mathbb P(\\text{touch } U \\text{ before } L) = \\frac{S_0 - L}{U - L}", says: "For a martingale that moves without jumps from S₀ and is certain to reach one of the levels L < S₀ < U." },
  ],
};
