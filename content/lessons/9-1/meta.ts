import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "first-in-line", title: "Orders meet in a queue", line: "Orders arrive, wait in line and trade. The last price is only the last place where two of them met." },
    { slug: "walk-the-book", title: "Buy, and sell again a second later", line: "A large order eats its way through the queue, and the area between two staircases is what it cost." },
    { slug: "clearing-house", title: "From a web of debts to one payment each", line: "Sixty debts between eight banks collapse into one line for each bank." },
  ],
  terms: [
    { id: "bid", term: "Bid", meaning: "The highest price that a waiting buyer offers right now. It is what you receive if you sell at once." },
    { id: "ask", term: "Ask", meaning: "The lowest price that a waiting seller accepts right now. It is what you pay if you buy at once. Also called the offer." },
    { id: "spread", term: "Bid-ask spread", meaning: "The ask minus the bid. A small order that buys and sells at once loses the spread on every share." },
    { id: "mid-price", term: "Middle price", meaning: "Halfway between bid and ask. A better guess of what something is worth than the last trade, but usually not a price you can trade at." },
    { id: "order-book", term: "Order book", meaning: "The list of all waiting orders, sorted by price and then by arrival." },
    { id: "limit-order", term: "Limit order", meaning: "An order with a worst price. It never does worse than that, but it may wait for ever." },
    { id: "market-order", term: "Market order", meaning: "An order to trade at once at the best prices there are, whatever they are." },
    { id: "liquidity", term: "Liquidity", meaning: "How much you can trade quickly without moving the price much." },
    { id: "dealer", term: "Dealer", meaning: "A firm that quotes a price to buy and a price to sell, and trades with its own money and stock." },
    { id: "market-maker", term: "Market maker", meaning: "A trader who keeps offering to buy and to sell, and hopes to earn the spread." },
    { id: "over-the-counter", term: "Over the counter", meaning: "Traded directly between two parties, usually a client and a dealer, and not on an exchange." },
    { id: "clearing", term: "Clearing house", meaning: "A firm that steps between the two sides of every trade, nets all debts and holds deposits against the failure of a member." },
    { id: "margin", term: "Margin", meaning: "A deposit that a trader leaves with a clearing house or broker, to cover losses if the trader cannot pay." },
    { id: "netting", term: "Netting", meaning: "Setting what you owe against what you are owed, so that only the difference is paid." },
  ],
  formulas: [
    { name: "Spread and middle price", tex: "s = a - b, \\qquad m = \\frac{a+b}{2}", says: "a is the ask and b the bid. Buying at a costs half a spread more than the middle." },
    { name: "Cost of walking the book", tex: "C(q) = \\sum_k p_k x_k, \\qquad x_k = \\min\\bigl(n_k, \\max(q - D_{k-1}, 0)\\bigr)", says: "An order for q shares takes the best price first. n is the size at each level and D the shares waiting at better prices." },
    { name: "Loss on a round trip", tex: "L(q) = C_{\\text{ask}}(q) - C_{\\text{bid}}(q) \\ge s\\,q", says: "Buy q and sell q at once. The spread is only the smallest possible cost." },
    { name: "Netting", tex: "\\text{net}_i = \\sum_j x_{ji} - \\sum_j x_{ij}, \\qquad \\sum_i \\text{net}_i = 0", says: "x with indices i and j is what i owes to j. Through a clearing house, each member pays or receives one number." },
  ],
};
