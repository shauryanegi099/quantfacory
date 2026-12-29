import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The price of a share has a spread of 20% after a year. Why does the average of its twelve month ends have a spread of 12.3%, and not of 20/√12 = 5.8%?",
      options: [
        { text: "Because twelve prices are too few for the rule to work", why: "With 252 prices the spread is 11.6%, almost the same. The number of prices is not the reason." },
        { text: "Because the prices share their early moves, so they are not independent", correct: true, why: "A move in the first month is in all twelve prices. No averaging removes it. The rule with the root needs independent numbers." },
        { text: "Because the average is taken under $\\mathbb Q$ and not under $\\mathbb P$", why: "The change of probabilities moves the trend. In this model the spread is the same under both." },
      ],
    },
    {
      question: "A call on the average of the last three month ends lives for one year. You double the volatility of the first month only. What happens to its price?",
      options: [
        { text: "It rises about as much as that of an ordinary call", correct: true, why: "The first month is in all three prices, so its move counts in full. Only the last two months count less." },
        { text: "Nothing, because the first month is not in the average", why: "The *price* of the first month end is not in the average, but its *move* is in every later price." },
        { text: "It rises by a quarter as much, since three of twelve months are averaged", why: "The share of dates is not what counts. The question is which prices contain the move." },
      ],
    },
    {
      question: "$A$ is the arithmetic average and $G$ the geometric average of the same positive prices. Which is certain, without any model?",
      options: [
        { text: "The call on $A$ costs a fixed percentage more than the call on $G$", why: "The difference depends on the volatility, the strike and the dates." },
        { text: "The two calls cost the same if the strike equals today's price", why: "$A$ is never smaller than $G$, and larger as soon as two prices differ. So its call is worth at least as much." },
        { text: "The call on $A$ costs at least as much as the call on $G$", correct: true, why: "On each path $A \\ge G$, so the payoff of the first call is never smaller." },
      ],
    },
    {
      question: "Eleven of twelve prices are fixed, and a month is left. How does the hedge of the average call behave, compared with an ordinary call with a month left?",
      options: [
        { text: "It becomes harder, because less time is left", why: "This holds for the ordinary call near its strike. In the average only one price in twelve is still open." },
        { text: "It is almost done. At most one twelfth of a share is still needed", correct: true, why: "A move of the share by 1 can move the average by at most 1/12." },
        { text: "It is the same, because both depend on the last price", why: "The ordinary call depends on the last price alone. The average depends on it by one twelfth." },
      ],
    },
    {
      question: "A colleague prices the monthly average call with an ordinary formula and a volatility of 20%/√3. He gets 7.34, the simulation gives 6.16. What is his main mistake?",
      options: [
        { text: "The volatility is too low. It should be 12.3%", why: "12.3% is the better number, and it makes his price even higher: 7.60." },
        { text: "Too few simulated paths", why: "The simulation is good to about 0.005 here. The difference of 1.2 is not noise." },
        { text: "He gave the average the full trend of the share", correct: true, why: "The average grows only about half as much as the last price: 102.8 on average, against 105.1. His formula uses the second number." },
      ],
    },
  ],
  cards: [
    { id: "13.3/spread", front: "What is the spread of the log average of prices on dates $t_1, \\dots, t_n$?", back: "$\\sigma\\sqrt{\\frac{1}{n^2}\\sum_{i,j}\\min(t_i,t_j)}$. For many even dates up to $T$: about $\\sigma\\sqrt{T/3}$. Constant volatility." },
    { id: "13.3/why", front: "Why does averaging more prices of one share not make the average quiet?", back: "The prices share their early moves. The first move is in all of them." },
    { id: "13.3/bounds", front: "Between which two numbers must the call on the arithmetic average lie?", back: "Between $C_G$ and $C_G + D(\\mathbb E[A]-\\mathbb E[G])$, with the geometric average $G$ of the same prices. In every model." },
    { id: "13.3/neighbour", front: "How do you price the arithmetic average with few paths?", back: "Simulate only the **gap** between the two payoffs, arithmetic less geometric, and add the known price of the geometric call." },
    { id: "13.3/mid-life", front: "Some prices of an average are fixed. What is left of the call?", back: "$m/n$ calls on the average of the $m$ open prices, with strike $(nK - \\text{sum of the fixed prices})/m$." },
    { id: "13.3/window", front: "An option pays on the average over the last stretch $w$ of its life. How much time counts?", back: "$T - \\frac23w$, for an average over every moment of the stretch and one volatility." },
    { id: "13.3/hedge", front: "How does the delta of an average call behave near the end?", back: "It falls asleep. With $m$ open prices of $n$, a move of 1 in the share moves the average by about $m/n$." },
  ],
  model: {
    title: "A call on an average",
    decision: "The price at which to buy or sell a cap on the average cost of regular purchases.",
    equation: "C_A = e^{-rT}\\,\\mathbb E^{\\mathbb Q}\\bigl[\\max(A - K, 0)\\bigr], \\qquad A = \\frac1n\\sum_{i=1}^n S_{t_i}",
    assumptions: "The dates and the source of the prices are written down (reasonable). The same amount is bought on each date (reasonable). One volatility for the whole year (doubtful). No jumps and no fat tails (false).",
    check: "With one date it is the ordinary call, 10.4506. With two dates it agrees with a grid without randomness. It lies between the two bounds 5.94 and 6.27.",
    matters: "When the averaging begins, then the volatility of the early months. The number of dates matters less and less: from 12 to 252 the price falls by about 6%.",
    trust: "The order: average call below the ordinary call, geometric below arithmetic. The bounds hold in every model.",
    doubt: "A price from one yearly volatility, if the calm and the loud months are not spread evenly.",
  },
};
