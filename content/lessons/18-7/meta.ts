import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "jar-and-field", title: "The jar and the field", line: "Every spring a share of the beans goes into the ground. The bet is good, and too much of it empties the jar." },
    { slug: "hill-of-growth", title: "The hill of growth", line: "Growth rises with the share, turns round and falls below zero. One weather record finds the top very slowly." },
    { slug: "how-long-is-the-long-run", title: "How long is the long run?", line: "The rule with the fastest growth is ahead in the end. After 25 years it is behind in almost one history of three." },
  ],
  terms: [
    { id: "growth-rate", term: "Growth rate", meaning: "The average log growth of wealth per round. In the long run almost every single history grows at this rate." },
    { id: "kelly-criterion", term: "Kelly criterion", meaning: "The rule to stake the share of wealth that makes the average logarithm of wealth largest. For repeated independent bets with known chances no rule grows faster in the long run." },
    { id: "fractional-kelly", term: "Fractional Kelly", meaning: "Staking a fixed part, such as half, of the Kelly share. It gives up some growth and has much smaller swings." },
  ],
  formulas: [
    { name: "Growth rate of a repeated bet", tex: "G(f) = \\mathbb E[\\ln(1 + fX)], \\qquad \\tfrac1n\\ln\\frac{W_n}{W_0} \\to G(f)", says: "f is the share of wealth at stake, X the gain per unit. Almost surely, for independent rounds with the same known chances and a finite average." },
    { name: "Kelly share of a bet", tex: "f^* = \\frac pa - \\frac qb", says: "Win b with chance p or lose a with chance q = 1 − p, per unit at stake. Nothing if this is not positive." },
    { name: "Kelly share of a fund", tex: "x^* = \\frac{\\mu}{\\sigma^2}, \\qquad g^* = r + \\tfrac12\\Bigl(\\frac\\mu\\sigma\\Bigr)^2", says: "μ is the average return above cash. For constant μ and σ, no jumps and steady rebalancing. It is the case γ = 1 of μ/(γσ²)." },
    { name: "Growth at k times Kelly", tex: "g = r + S^2\\Bigl(k - \\frac{k^2}2\\Bigr), \\qquad S = \\frac\\mu\\sigma", says: "Half of Kelly keeps three quarters of the extra growth. Twice Kelly keeps nothing." },
    { name: "Ever down to the part y", tex: "\\mathbb P(\\text{ever below } y) = y^{\\,2/k-1}, \\qquad 0 < k < 2", says: "For wealth measured against cash, with 0 < y < 1, constant μ and σ and no jumps. With full Kelly the chance to halve one day is one half." },
    { name: "Kelly with an estimated average", tex: "\\mathbb E[g] = r + S^2\\Bigl(k - \\frac{k^2}2\\Bigr) - \\frac{k^2}{2T}", says: "The share is k times the estimate from T earlier years, the volatility is known. The best k is S²/(S² + 1/T)." },
  ],
};
