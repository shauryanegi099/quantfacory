import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "prices-that-learn", title: "Prices that learn from orders", line: "Some customers know the value. Each trade moves the quotes, the maker breaks even, and the others pay." },
    { slug: "a-maker-managing-inventory", title: "A market maker managing inventory", line: "The same day with quotes that stay and with quotes that lean against the shelf." },
    { slug: "how-far-to-lean", title: "How far to lean", line: "The well-known formula and the exact solution agree in the evening and part in the morning." },
  ],
  terms: [
    { id: "adverse-selection", term: "Adverse selection", meaning: "The other side chooses when to trade and knows more than you. So your trades happen more often when they are bad for you." },
    { id: "reservation-price", term: "Reservation price", meaning: "The price at which it makes no difference to you whether you trade. For a person who holds much, it lies below the market price." },
    { id: "markout", term: "Markout", meaning: "The average move of the middle price some time after a trade, seen from the maker's side. It measures how much the customers knew." },
  ],
  formulas: [
    { name: "Quotes that earn nothing", tex: "\\text{ask} = \\mathbb E[V \\mid \\text{buy}], \\quad \\text{bid} = \\mathbb E[V \\mid \\text{sale}]", says: "For a maker neutral to risk, without costs, who breaks even on each customer." },
    { name: "Spread from ignorance", tex: "s = \\frac{4\\pi p(1-p)}{1-\\pi^2(2p-1)^2}\\,(V_H - V_L)", says: "Two possible values, a share π of customers who know, belief p in the high value. At p = ½ it is π(V_H − V_L)." },
    { name: "Money of a maker", tex: "\\sum_{\\text{trades}} \\delta + \\sum_t q_t\\,(S_{t+1}-S_t)", says: "What the trades earn against the middle price, plus the moves of the shares held. Always true." },
    { name: "Reservation price", tex: "r = S - q\\,\\gamma\\sigma^2\\,(T-t)", says: "Exact for exponential utility, a normal price without drift, and somebody who does not trade again. An approximation for a maker who does." },
    { name: "Avellaneda-Stoikov spread", tex: "\\gamma\\sigma^2(T-t) + \\frac2\\gamma\\ln\\Bigl(1+\\frac\\gamma k\\Bigr)", says: "Approximate distance from bid to ask, for customers who arrive at the rate A·exp(−kδ) on each side. No jumps, no drift." },
  ],
};
