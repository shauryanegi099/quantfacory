import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "follow-or-fade", title: "Follow or fade", line: "One series, two opposite bets. Count how often a move continues, and you know who wins." },
    { slug: "rank-or-follow", title: "Rank or follow", line: "Four made-up markets. In one of them following works and ranking earns nothing, in another it is the other way round." },
    { slug: "winners-after-a-fall", title: "Winners after a fall", line: "Buy last year's winners after a falling market, and you hold a hidden bet against the rebound." },
  ],
  terms: [
    { id: "momentum", term: "Momentum", meaning: "The tendency of past winners to go on doing better than past losers, or of a price to go on in the direction in which it has moved." },
    { id: "momentum-over-time", term: "Momentum over time", meaning: "Each share is held in the direction of its own past return. Whether it pays depends on the memory of each share. Also called time-series momentum." },
    { id: "momentum-across", term: "Momentum across shares", meaning: "Shares are ranked against each other. The past winners are bought and the past losers sold, whatever the market did. Also called cross-sectional momentum." },
    { id: "lead-lag", term: "Lead and lag", meaning: "The returns of some shares tell something about the later returns of others, while no share needs to have a memory of its own." },
  ],
  formulas: [
    { name: "Following the whole move", tex: "\\sum_t X_t\\,r_{t+1} = \\tfrac12\\Bigl(X_T^2 - \\sum_t r_t^2\\Bigr)", says: "Hold the move since the start. The gain is half the squared total move minus half the sum of the squared single moves. True for every path." },
    { name: "Ranking and following", tex: "\\text{across} = \\text{over time} - \\text{the average share over time}", says: "True on each day, for holdings that are linear in the past return. Followed by averages it gives the three sources of a ranking profit." },
    { name: "Three sources of a ranking", tex: "\\bar\\gamma - \\gamma_m + \\operatorname{Var}(\\mu_i)", says: "Average own memory of the shares, minus the memory of the average share, plus the spread of the average returns." },
    { name: "Fading a gap", tex: "\\mathbb E[-u_t\\,\\Delta u_{t+1}] = (1-\\varphi)\\operatorname{Var}(u)", says: "The average daily gain of holding minus the gap, if the gap is a stationary AR(1) with mean zero and share φ kept from day to day." },
  ],
};
