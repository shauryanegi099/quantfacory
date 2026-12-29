import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "a-live-order-book", title: "A live order book", line: "Orders arrive, trade and are withdrawn. Follow your own order through the queue, and see it left behind." },
    { slug: "price-jumps-on-the-spot", title: "The price that jumps on the spot", line: "Nothing happens to the value, and the trade price never rests. Read the spread from the jumps." },
    { slug: "one-order-calls-the-next", title: "One order calls the next", line: "The same number of orders on average, one by one or in bursts. More than half are answers to other orders." },
  ],
  terms: [
    { id: "price-time-priority", term: "Price-time priority", meaning: "The rule that the best price trades first, and among equal prices the order that came first." },
    { id: "microstructure", term: "Market microstructure", meaning: "The study of how orders become trades and prices: who waits, who hurries, and what each trade reveals." },
    { id: "effective-spread", term: "Effective spread", meaning: "Twice the distance between the price paid and the middle at that moment. It is what a round trip really costs." },
    { id: "calls-per-order", term: "Branching ratio", meaning: "In a self-exciting process, the average number of events that one event calls directly. It must be below 1." },
  ],
  formulas: [
    { name: "Time in the queue", tex: "\\sum_{k=0}^{a} \\frac{1}{\\mu + k\\,\\theta}", says: "Average time until your order is filled with a orders ahead. Market orders come at the rate μ, each waiting order leaves at the rate θ, and the price stays the best one." },
    { name: "Roll's spread", tex: "s = 2\\sqrt{-\\operatorname{Cov}(\\Delta p_t, \\Delta p_{t+1})}", says: "The spread read from trade prices. Buy or sell must be a fair coin each time, independent of the news, and the spread constant. No answer if the covariance is positive." },
    { name: "Roll's spread with followers", tex: "s\\,(1-\\varphi)", says: "What the formula reports if the sides of trades in a row have the correlation φ and the memory fades by the factor φ per trade." },
    { name: "Self-exciting rate", tex: "\\lambda_t = \\mu + \\sum_{t_i < t} n\\beta\\,e^{-\\beta(t-t_i)}", says: "Each event lifts the rate by nβ, and the lift fades at the speed β. n < 1 is the number of events that one event calls." },
    { name: "Averages of a self-exciting process", tex: "\\Lambda = \\frac{\\mu}{1-n}, \\quad \\frac{\\operatorname{Var} N}{\\mathbb E N} \\to \\frac{1}{(1-n)^2}", says: "Average rate, and variance of the count in a long window divided by its average. For a Poisson process the ratio is 1." },
  ],
};
