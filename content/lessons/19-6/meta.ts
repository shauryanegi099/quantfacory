import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "weak-forecast-many-shares", title: "One weak forecast, many shares", line: "A rating that is hardly better than a coin, on one share, on 100 and on 400." },
    { slug: "breadth-has-a-ceiling", title: "Breadth has a ceiling", line: "Add shares up to 500. If the bets are linked a little, they are worth no more than 20." },
    { slug: "one-wild-share", title: "One wild share", line: "One of forty shares jumps. The ordinary correlation follows it, the ranks hardly notice." },
  ],
  terms: [
    { id: "information-coefficient", term: "Information coefficient (IC)", meaning: "The correlation, across shares and for one date, between a signal and the return that comes after it." },
    { id: "rank-correlation", term: "Rank correlation", meaning: "The ordinary correlation of the ranks. It asks only whether the order agrees, so one extreme value cannot rule it. Also called Spearman correlation." },
    { id: "breadth", term: "Breadth", meaning: "The number of independent bets in a year." },
    { id: "information-ratio", term: "Information ratio", meaning: "Average gain of the bets above the benchmark, divided by the spread of that gain, per year. For a rule whose holdings add up to zero it is its Sharpe ratio." },
  ],
  formulas: [
    { name: "Fundamental law", tex: "\\text{ratio of a year} \\approx \\rho\\,\\sqrt{N T}", says: "ρ is the correlation of forecast and outcome, N the number of shares, T the number of periods in a year. For small ρ and unlinked bets, held in proportion to the forecast." },
    { name: "Correlation of two bets", tex: "q \\cdot c", says: "Correlation of the two signals times correlation of the two unexplained returns." },
    { name: "What N linked shares are worth", tex: "N_{\\text{eff}} = \\frac{N}{1 + (N-1)\\,q\\,c} < \\frac{1}{q\\,c}", says: "For any two shares with signal correlation q and return correlation c, both positive. No number of shares is worth more than 1/(qc)." },
    { name: "Ranks of normal numbers", tex: "\\rho_{\\text{rank}} = \\frac{6}{\\pi}\\arcsin\\frac{\\rho}{2}", says: "Rank correlation of two jointly normal numbers with ordinary correlation ρ. For small ρ about 0.95 ρ." },
  ],
};
