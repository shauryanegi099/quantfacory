import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "cash-and-carry", title: "Sell later, buy now", line: "Two positions that swing wildly, and a sum that hardly moves. That sum fixes the forward price." },
    { slug: "daily-settlement", title: "Paid every evening", line: "Sixty days in the account of somebody who bought a future. They are right at the end, and it may not help." },
    { slug: "closing-gap", title: "The gap closes on the last day", line: "An index drops on dividend days and its future does not. On the last day they are the same number." },
  ],
  terms: [
    { id: "forward-contract", term: "Forward contract", meaning: "A binding agreement between two parties to trade something on a later date at a price fixed today. Nothing is paid at the start." },
    { id: "futures-contract", term: "Future", meaning: "A forward contract in a standard form, traded on an exchange. Gains and losses are paid every day." },
    { id: "cost-of-carry", term: "Cost of carry", meaning: "What it costs to buy something now and hold it until a later date: interest and storage, less any income." },
    { id: "cash-and-carry", term: "Cash and carry", meaning: "Buying something with a loan, holding it, and selling it forward on the same day. The result is known at the start." },
    { id: "arbitrage", term: "Arbitrage", meaning: "A set of trades that costs nothing, can never lose and sometimes gains. In a working market it does not last." },
    { id: "daily-settlement", term: "Daily settlement", meaning: "Paying the day's gain or loss on a future every evening, so that no large debt can build up." },
    { id: "margin-call", term: "Margin call", meaning: "The demand to pay more money into a margin account after losses. Whoever cannot pay has the position closed." },
    { id: "futures-basis", term: "Basis", meaning: "The gap between a future and the price of the thing itself. It is zero at the final settlement." },
  ],
  formulas: [
    { name: "Forward price", tex: "F = S\\,e^{(r-q)T}", says: "Today's price S plus interest at the rate r, less income at the rate q, until T." },
    { name: "Forward price with known payments", tex: "F = \\Bigl(S - \\sum_i D_i e^{-r t_i}\\Bigr) e^{rT}", says: "Take off the present value of the dividends that fall before T, then add interest." },
    { name: "Value of an old contract", tex: "V = (F_{\\text{now}} - K)\\,e^{-r\\tau}", says: "What the right and duty to buy at K is worth, when the forward price has moved and τ years are left." },
    { name: "A future adds up", tex: "\\sum_{i=1}^{n}(G_i - G_{i-1}) = S_T - G_0", says: "All daily payments together are the last level less the price at the start." },
  ],
};
