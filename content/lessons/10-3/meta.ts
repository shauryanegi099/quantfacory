import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "tree-folds-back", title: "The tree folds back", line: "Share prices grow to the right. Values come back from the last day, pair by pair, until one number is left." },
    { slug: "along-a-path", title: "Follow the hedge along one path", line: "Buy after a rise, sell after a fall, and arrive with exactly what the call pays. All eight times." },
    { slug: "size-not-chance", title: "The chance does not matter, the size does", line: "Ninety years of a hedged seller. Change how often the share rises, then change how far it moves." },
  ],
  terms: [
    { id: "binomial-tree", term: "Binomial tree", meaning: "A model in which the share moves up or down by a fixed factor at each step. Up then down leads to the same price as down then up." },
    { id: "backward-induction", term: "Backward induction", meaning: "Solving a problem from its last date to its first. Each step only needs the results of the step after it." },
    { id: "self-financing", term: "Self-financing", meaning: "A strategy that never takes money in or pays money out on the way. Whatever is bought is paid for by selling something else or by its own loan." },
    { id: "dynamic-hedging", term: "Dynamic hedging", meaning: "Changing the number of shares held against a claim as time passes and the share moves." },
    { id: "knock-out", term: "Knock-out option", meaning: "An option that becomes worthless for ever as soon as the share touches a given level." },
  ],
  formulas: [
    { name: "One step back in a tree", tex: "V_k(S) = e^{-r\\Delta t}\\bigl(q\\,V_{k+1}(uS) + (1-q)\\,V_{k+1}(dS)\\bigr)", says: "Start with the payoff at the last step. European claims." },
    { name: "Weight of an up move", tex: "q = \\frac{e^{r\\Delta t} - d}{u - d}", says: "Under Q, the same at every node if u, d and r are. The growth of the bank in one step must lie strictly between d and u." },
    { name: "Shares to hold at a node", tex: "\\Delta_k(S) = \\frac{V_{k+1}(uS) - V_{k+1}(dS)}{(u-d)\\,S}", says: "From this node until the next step." },
    { name: "A common choice of moves", tex: "u = e^{\\sigma\\sqrt{\\Delta t}}, \\qquad d = 1/u", says: "Fits the volatility of the share. Works if √Δt < σ/|r|." },
    { name: "Price in one go", tex: "V_0 = e^{-rT}\\sum_{j=0}^{n}\\binom nj q^j(1-q)^{n-j}\\,g\\bigl(S_0u^jd^{\\,n-j}\\bigr)", says: "Only for claims that depend on the last price alone." },
  ],
};
