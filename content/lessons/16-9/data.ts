import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A caplet covers the interest from year 4 to year 5, with a rate that is fixed at the start. Which numbers go into the formula of lesson 11.6?",
      options: [
        { text: "Time 5, bond of year 5", why: "The payment is made in year 5. But the rate stops moving in year 4." },
        { text: "Time 4, bond of year 5", correct: true, why: "The rate can move for four years, and the money comes after five." },
        { text: "Time 4, bond of year 4", why: "The time is right. The payment, however, is made one year later." },
      ],
    },
    {
      question: "A cap costs more than the floor with the same strike and dates. What follows?",
      options: [
        { text: "The strike lies below the swap rate", correct: true, why: "Cap less floor is $A(S-K)$. It is positive if $S > K$." },
        { text: "Traders expect rising rates", why: "The difference follows from today's bonds alone. It is not a forecast." },
        { text: "Volatility is high", why: "Volatility lifts both by the same amount." },
      ],
    },
    {
      question: "In which unit does the forward swap rate have no drift?",
      options: [
        { text: "The bond that ends with the first payment", why: "This is the home of the first forward rate only." },
        { text: "The bond that ends with the last payment", why: "In the Python check its average there was 3.494% and not 3.522%." },
        { text: "The annuity", correct: true, why: "The swap rate is a difference of two bonds, counted in the annuity." },
      ],
    },
    {
      question: "Correlations between the forward rates fall, and nothing else changes. What happens to a cap and to a payer swaption?",
      options: [
        { text: "The cap keeps its price, the swaption gets cheaper", correct: true, why: "Each caplet looks at one rate. The swap rate is an average, and averages of loosely linked rates move less." },
        { text: "Both get cheaper", why: "A cap is a sum of options on single rates. None of them knows the correlation." },
        { text: "The swaption gets dearer, because more can happen", why: "More can happen to the rates one by one. Their average moves less." },
      ],
    },
    {
      question: "A forward rate of 0.5% has moved by 0.8 points a year. A program with moves in percent prices a floor at 0%. What does it say?",
      options: [
        { text: "Zero, whatever volatility you type in", correct: true, why: "In that model a rate never falls below zero, so the floor never pays." },
        { text: "A little too low, which a higher volatility repairs", why: "No volatility helps. The payment is zero in every future of the model." },
        { text: "About 232,000 on 100 million", why: "This is the price with moves in points." },
      ],
    },
    {
      question: "The normal volatility of a swap rate is 80 basis points. What is a typical move in one trading day?",
      options: [
        { text: "About 0.3 basis points", why: "You divided by 252. Spread grows with the root of time." },
        { text: "About 5 basis points", correct: true, why: "$80/\\sqrt{252} = 5.04$. This is why traders like the quote: they can compare it with yesterday." },
        { text: "About 80 basis points", why: "That is the size for a whole year." },
      ],
    },
  ],
  cards: [
    { id: "16.9/caplet", front: "Caplet on a rate fixed at $T_{i-1}$ and paid at $T_i$: which time, which bond?", back: "The rate moves until $T_{i-1}$. The price is counted in the bond of $T_i$, times $\\tau_i$." },
    { id: "16.9/parity", front: "Cap less floor, with the same strike $K$?", back: "The payer swap: $A\\,(S-K)$ for a loan of 1. No model is needed. The two are equal for $K = S$." },
    { id: "16.9/annuity", front: "Why has the swap rate no drift under the annuity measure?", back: "$S(t)A(t) = P(t,T_0)-P(t,T_n)$ is the price of one bond less another. Counted in the unit $A$ it is a martingale." },
    { id: "16.9/swaption", front: "Payer swaption, for a loan of 1?", back: "$A(0)\\,\\mathbb E^A[\\max(S(T_0)-K,0)]$. Payer less receiver is $A(0)(S(0)-K)$." },
    { id: "16.9/order", front: "Which is dearer, a payer swaption or the cap on the same periods and strike?", back: "The cap, or they are equal. Many small decisions are worth at least as much as one for all." },
    { id: "16.9/zero", front: "What do you do when rates come near zero?", back: "Let the rate move in points (Bachelier), or add a shift and let the sum move in percent. A plain lognormal rate gives every floor at 0% away." },
  ],
  model: {
    title: "Caps, floors and swaptions",
    decision: "What to charge a borrower for a limit on five years of interest, year by year or all at once.",
    equation: "V = A(0)\\,\\mathbb E^A\\bigl[\\max(S(T_0)-K,0)\\bigr], \\qquad S(T_0) = S(0)+\\sigma_N\\sqrt{T_0}\\,Z",
    assumptions: "One curve, and nobody fails to pay (reasonable). Moves of the same size in points at every level (doubtful). One volatility for all strikes (false).",
    check: "Cap less floor and payer less receiver are the swap. The swaption agrees with a simulation of the five rates counted in the last bond.",
    matters: "The volatility for all of them, the correlation for the swaption, and below 1% the choice between points and percent.",
    trust: "The parities, and prices near the swap rate.",
    doubt: "Prices far from the swap rate and near a rate of zero, where the choice of the model decides.",
  },
};
