import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Two shares without dividends have constant volatilities. You count in shares of B and use the weights that belong to B. What is a fair game?",
      options: [
        { text: "The price of A in money", why: "In money A grows at $r+\\rho\\,\\sigma_A\\sigma_B$ under these weights. Only prices divided by $B$ are martingales." },
        { text: "The price of A divided by the price of B", correct: true, why: "Under $\\mathbb Q^B$ the price of every traded asset without payouts, counted in shares of B, is a martingale." },
        { text: "The price of B divided by the price of A", why: "That needs the weights that belong to A. Under $\\mathbb Q^B$ this ratio has the upward trend $\\sigma^2$." },
      ],
    },
    {
      question: "The interest rate rises, and both share prices, their volatilities and their correlation stay as they are. What happens to the price of the right to swap B for A (no dividends)?",
      options: [
        { text: "Nothing", correct: true, why: "The strike is a share of B, and its price is known today. The hedge is long A and short B, without a bank account." },
        { text: "It rises, as for every call", why: "A call gains because its strike is money that is paid later. Here the strike is a share." },
        { text: "It falls, because the payment is discounted more", why: "Under $\\mathbb Q$ the payment also grows with the rate, by exactly the same factor." },
      ],
    },
    {
      question: "In one future share B has tripled, and money in the bank has grown by 5%. How does the weight of this future change when you go from money to B as the unit?",
      options: [
        { text: "It becomes smaller by the factor 1.05/3", why: "That is the way back, from B to money." },
        { text: "It stays the same, since all futures are equally possible", why: "The same futures remain *possible*, but their weights change." },
        { text: "It becomes larger by the factor 3/1.05", correct: true, why: "The factor is $(B_T/B_0)/(M_T/M_0)$. Futures in which the new unit does well count more." },
      ],
    },
    {
      question: "Share A has a volatility of 40%, share B one of 30%, and they are uncorrelated. What is the volatility of A/B?",
      options: [
        { text: "50%", correct: true, why: "$\\sqrt{0.16+0.09} = 0.5$. In the triangle the angle is a right one, with the sides 3, 4 and 5." },
        { text: "10%", why: "The difference of the two is right only for a correlation of 1." },
        { text: "70%", why: "The sum of the two is right only for a correlation of −1." },
      ],
    },
    {
      question: "Interest rates are random. When may you price a payment $H$ at $T$ as today's bond price times an average of $H$?",
      options: [
        { text: "Always, with the average under $\\mathbb Q$", why: "Under $\\mathbb Q$ the discount is random too. If it is linked to $H$, the average of the product is not the product of the averages." },
        { text: "Never, because rates and payment may be linked", why: "They may be linked. The new weights take care of that." },
        { text: "With the average under the forward measure for $T$", correct: true, why: "The bond that ends at $T$ is worth 1 there. So $V_0 = D(0,T)\\,\\mathbb E^T[H]$." },
      ],
    },
    {
      question: "In Margrabe's formula for the right to give B and receive A, what is $N(d_2)$?",
      options: [
        { text: "The real-world chance that A ends above B", why: "No price contains a real-world chance." },
        { text: "The chance that A ends above B, with the weights of B", correct: true, why: "And $N(d_1)$ is the same chance with the weights of A. In the hedge they are the numbers of shares." },
        { text: "The chance that A ends above B, with the weights of money", why: "That is a third number, in the example 54%. It does not appear in the formula." },
      ],
    },
  ],
  cards: [
    { id: "11.7/rule", front: "How do you price a payment $H$ at $T$ with the numéraire $U$?", back: "$V_0 = U_0\\,\\mathbb E^U[H/U_T]$, under the probabilities that make traded prices divided by $U$ martingales. The price is the same for every numéraire." },
    { id: "11.7/weights", front: "Which weights lead from $\\mathbb Q$ (money $M$ as the unit) to the unit $U$?", back: "$\\dfrac{d\\mathbb Q^U}{d\\mathbb Q} = \\dfrac{U_T/U_0}{M_T/M_0}$. Needed: $U/M$ is a true martingale under $\\mathbb Q$ and $U > 0$." },
    { id: "11.7/unit", front: "What may be a numéraire?", back: "Something traded that is always worth more than zero and pays nothing out. If it pays dividends, take the position with all of them reinvested." },
    { id: "11.7/growth", front: "Two shares, no dividends, constant volatilities. How fast do they grow with the weights that belong to B?", back: "B at $r+\\sigma_B^2$, A at $r+\\rho\\,\\sigma_A\\sigma_B$. The ratio A/B then has no trend." },
    { id: "11.7/margrabe", front: "Price of the right to give B and receive A at $T$ (no dividends, constant volatility $\\sigma$ of the ratio)?", back: "$A_0N(d_1)-B_0N(d_2)$, $d_{1,2} = \\dfrac{\\ln(A_0/B_0)\\pm\\frac12\\sigma^2T}{\\sigma\\sqrt T}$, $\\sigma^2 = \\sigma_A^2+\\sigma_B^2-2\\rho\\,\\sigma_A\\sigma_B$." },
    { id: "11.7/rate", front: "Why is there no interest rate in the price of an exchange option?", back: "The strike is a share and not money that is paid later. The hedge, long A and short B, holds no bank account." },
    { id: "11.7/forward", front: "What is the forward measure for $T$ good for?", back: "$V_0 = D(0,T)\\,\\mathbb E^T[H]$, also with random interest rates. Forward prices for $T$ are martingales under it. With known rates it is the same as $\\mathbb Q$." },
  ],
  model: {
    title: "The right to swap two shares",
    decision: "At which price to buy or sell the right to give B and receive A in a year.",
    equation: "V_0 = B_0\\,\\mathbb E^{B}\\bigl[\\max(A_T/B_T-1,0)\\bigr], \\qquad \\sigma^2 = \\sigma_A^2+\\sigma_B^2-2\\rho\\,\\sigma_A\\sigma_B",
    assumptions: "Both shares can be traded and their dividends are known (reasonable). Constant volatilities and no jumps in the ratio (doubtful). Constant correlation (false).",
    check: "Counted in money and counted in shares of B, 400,000 futures each, the simulation gives one price. With a bond in place of B it gives the ordinary call.",
    matters: "The correlation, and through it the volatility of the ratio. The interest rate does not matter at all.",
    trust: "The method: a unit, the weights that belong to it, and no mixing.",
    doubt: "One volatility of the ratio from a long record, together with its error bar.",
  },
};
