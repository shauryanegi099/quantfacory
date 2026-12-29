import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "right-or-duty", title: "The same price, with and without the duty", line: "Twelve hundred possible years fall on two contracts. One takes them all, the other only the good ones." },
    { slug: "option-melts", title: "How an option melts", line: "The value curve sinks onto the payoff as time runs out. For one kind of put it starts out below." },
    { slug: "strike-distance", title: "A strike that runs away", line: "The strike does not move, and with every week it is further out of reach." },
  ],
  terms: [
    { id: "premium", term: "Premium", meaning: "The price of an option. The buyer pays it at the start and does not get it back." },
    { id: "expiry", term: "Expiry", meaning: "The last day of an option. After it the right is gone." },
    { id: "in-the-money", term: "In the money", meaning: "An option that would pay something if it ended at the forward price: a call with a strike below it, a put with a strike above it. Many people use today's price instead of the forward price." },
    { id: "out-of-the-money", term: "Out of the money", meaning: "An option that would pay nothing if it ended at the forward price, and whose strike is not equal to it. Many people use today's price instead." },
    { id: "intrinsic-value", term: "Intrinsic value", meaning: "What an option would pay if the final price were the forward price, in today's money. Many people use today's price instead of the forward price." },
    { id: "european-option", term: "European option", meaning: "An option that can be used only on its last day." },
    { id: "american-option", term: "American option", meaning: "An option that can be used on any day up to its last." },
    { id: "settlement-price", term: "Final settlement price", meaning: "The official level, fixed by the rules of the contract, against which options and futures are paid out at the end." },
  ],
  formulas: [
    { name: "Payoffs", tex: "C_T = \\max(S_T-K,\\,0), \\quad P_T = \\max(K-S_T,\\,0)", says: "What the owner of a call and of a put receives at expiry T, with strike K." },
    { name: "Right, duty and put", tex: "\\max(S_T-K,0) - \\max(K-S_T,0) = S_T - K", says: "A call bought and a put sold is the same as the duty to buy at K." },
    { name: "The right is worth at least the duty", tex: "\\mathbb{E}[\\max(X-K,0)] \\ge \\max(\\mathbb{E}[X]-K,\\,0)", says: "The average of the payoff is never below the payoff of the average." },
    { name: "Moneyness in typical moves", tex: "k = \\frac{\\log(K/F)}{\\sigma\\sqrt{T}}", says: "How many typical moves the strike K lies above the forward price F. Negative if it lies below." },
    { name: "Cash at expiry", tex: "\\text{cash} = n \\times \\text{size} \\times \\max(S_{\\text{final}} - K,\\,0)", says: "For n index calls settled in cash. For puts the difference is the other way round." },
  ],
};
