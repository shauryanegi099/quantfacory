import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Share and strike are both at 100, there are no dividends, and the interest rate is above zero. The call costs more than the put. Why?",
      options: [
        { text: "The market expects the share to rise", why: "Parity holds whatever anybody expects. Opinions move the call and the put together." },
        { text: "The buyer of the call pays the strike later, and money later is worth less", correct: true, why: "$C - P = S_0 - Ke^{-rT}$. With share and strike equal, that is the interest on the strike." },
        { text: "A call can gain without limit, a put cannot", why: "That sounds right, but it would hold at an interest rate of zero too. There the two cost the same." },
      ],
    },
    {
      question: "What do you need to assume about the share price for put-call parity to hold?",
      options: [
        { text: "That it is lognormal", why: "No distribution is used in the proof. It compares two baskets, one outcome at a time." },
        { text: "That its volatility is known", why: "Volatility moves the call and the put by the same amount, and the difference does not notice." },
        { text: "Nothing about how it moves", correct: true, why: "The proof needs European options, no dividends (or known ones), and that you can trade, borrow and sell short at the quoted prices." },
      ],
    },
    {
      question: "In a quote sheet, the gap in parity is about zero at every strike except one, where it is −1.3. What do you suspect first?",
      options: [
        { text: "One of the two prices at that strike is old or wrong", correct: true, why: "A wrong rate or a forgotten dividend would move every strike. A single bar points to a single quote." },
        { text: "The interest rate is wrong", why: "That leaves a gap at every strike, a little larger at high strikes." },
        { text: "There is a dividend you forgot", why: "That leaves the same gap at every strike." },
      ],
    },
    {
      question: "The share is at 100 and pays no dividend. A European call with strike 90 costs 13.50, and $90\\,e^{-rT} = 85.61$. What is true?",
      options: [
        { text: "The call is fine: exercising it would give 10", why: "A European call cannot be exercised today, and it is worth more than that: at least $100 - 85.61 = 14.39$." },
        { text: "The volatility must be very low", why: "Even with no volatility at all, the call is worth 14.39. No volatility gives 13.50." },
        { text: "The price lies below the lowest possible one", correct: true, why: "The bound is $S_0 - Ke^{-rT} = 14.39$. If somebody really sold at 13.50, there would be free money. More likely the price is old." },
      ],
    },
    {
      question: "Quotes for a call and a put miss parity by 0.20. Each option has a spread of 0.30. Is there free money?",
      options: [
        { text: "Yes, any gap can be locked in", why: "You buy at the ask and sell at the bid. Half a spread on each option already costs 0.30." },
        { text: "Most likely not, trading costs more than the gap", correct: true, why: "Two half spreads are 0.30, before the cost of trading the share. A gap inside the spread is not a mistake." },
        { text: "Only if the volatility is known", why: "Volatility plays no part in parity." },
      ],
    },
    {
      question: "Call prices at strikes 95, 100 and 105 are 13, 11 and 8. What is wrong?",
      options: [
        { text: "Nothing, they fall as the strike rises", why: "Falling is one condition. The prices also have to bend upwards." },
        { text: "The middle one is dearer than the average of its neighbours", correct: true, why: "$13 - 2\\times11 + 8 = -1$. This butterfly would pay you 1 today and can never cost you anything later." },
        { text: "They fall too fast", why: "They may fall by up to $D$ per point of strike, which is close to 5 between neighbours here." },
      ],
    },
  ],
  cards: [
    { id: "9.7/parity", front: "State put-call parity for a share without dividends, with its conditions.", back: "$C - P = S_0 - Ke^{-rT}$, for **European** options with the same strike and expiry, if you can trade, borrow and sell short at the quoted prices." },
    { id: "9.7/why", front: "Which two baskets prove put-call parity?", back: "Share + put, and cash $Ke^{-rT}$ + call. Both end as $\\max(S_T, K)$, so they cost the same today." },
    { id: "9.7/forward", front: "How does parity read with a forward price?", back: "$C - P = D\\,(F - K)$. Dividends are already inside $F$." },
    { id: "9.7/bounds", front: "What are the bounds for a European call without dividends?", back: "$\\max(S_0 - Ke^{-rT}, 0) \\le C \\le S_0$. Below: buy it, sell the share short, save the strike." },
    { id: "9.7/pattern", front: "What pattern do an old quote, a forgotten dividend and a wrong rate leave in the parity gaps?", back: "Old quote: **one** strike. Dividend: the **same** gap everywhere. Rate: a gap that **grows with the strike**." },
    { id: "9.7/convex", front: "Why can a call not be dearer than the average of its two neighbours at equal distances?", back: "The butterfly would bring in money today, and its payoff is never below zero." },
  ],
  model: {
    title: "Put-call parity as a test of quotes",
    decision: "Whether a price in a quote sheet can be used, or has to be dropped.",
    equation: "\\begin{gathered} C - P = S_0 - K e^{-rT} \\\\ \\max(S_0 - Ke^{-rT}, 0) \\le C \\le S_0 \\end{gathered}",
    assumptions: "European options, no dividends or known ones (check the contract). All prices are from the same moment (doubtful). One rate for lending and borrowing (doubtful). The share can be sold short (doubtful for some shares).",
    check: "In a calm, a wild and a crashing world, prices made by averaging payoffs satisfy parity at every strike to ten decimals.",
    matters: "With a month left: the age of a price and any dividend. With a year left: the interest rate as well.",
    trust: "It to say that something is wrong with a pair of quotes.",
    doubt: "Gaps smaller than two half spreads, and any claim to have found free money.",
  },
};
