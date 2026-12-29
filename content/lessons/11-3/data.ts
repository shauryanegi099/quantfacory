import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You go from P to Q with the weights of this lesson. What happens to a single path of the share?",
      options: [
        { text: "It is tilted downwards, so that it grows at $r$", why: "That is the other way to do the calculation, with new paths. The weights leave every path as it is." },
        { text: "Nothing happens to it, but it counts more or less", correct: true, why: "The path, its volatility and its final price stay. Only its importance in the average changes." },
        { text: "It becomes less volatile", why: "The volatility can be read off the path itself, and no weight changes what is on the path." },
      ],
    },
    {
      question: "A share grows by 12% a year, the bank pays 5%, the volatility is 20%. Which years get a weight above 1?",
      options: [
        { text: "Years that end high", why: "It is the other way round. The good years must count less, or the average would stay above the bank." },
        { text: "All years, because prices contain a premium", why: "The weights average 1 under P. If some are above 1, others must be below." },
        { text: "Years that end low", correct: true, why: "$\\theta$ is positive, so the weight $e^{-\\theta B_T - \\theta^2T/2}$ is large when $B_T$ is far below zero." },
      ],
    },
    {
      question: "Why may the call be priced as if the share grew at the bank rate?",
      options: [
        { text: "Because there is a copy whose cost is this average", correct: true, why: "Under Q the discounted value of the copy is a martingale. So the discounted average of the payoff is the money the copy needs at the start." },
        { text: "Because over a short time the growth hardly matters", why: "The method is exact for every horizon. For ten years as well, the growth rate does not enter." },
        { text: "Because investors in options do not mind risk", why: "Nothing is assumed about anybody's feelings. The weights differ from the real chances exactly because investors do mind." },
      ],
    },
    {
      question: "You have 1,000 paths of one year, simulated day by day with growth 12% and volatility 30%. You need a price for growth 5% and volatility 20%. What can weights do?",
      options: [
        { text: "Repair the growth, but not the volatility", correct: true, why: "The 1,000 paths are worth about 947 for a change of the growth. For a change of the volatility over many days they are worth less than one." },
        { text: "Repair both, because any two bells can be turned into each other", why: "For one single step that is true. Over many steps the weights multiply, and almost nothing is left of the sample." },
        { text: "Repair neither", why: "The growth is what Girsanov's theorem takes care of. For moderate values of $\\theta$ it works well with real samples." },
      ],
    },
    {
      question: "In the formula, why is there $N(d_1)$ beside $S$ and not $N(d_2)$ again?",
      options: [
        { text: "Because the share price is paid later than the strike", why: "Both change hands at expiry, at the same moment." },
        { text: "Because futures with a high share price count more in the first part", correct: true, why: "The first part averages the share price where the call pays. Counting by the price slides the bell by $\\sigma\\sqrt T$, and $d_1 = d_2 + \\sigma\\sqrt T$." },
        { text: "Because $N(d_1)$ uses the growth of the real world", why: "Both numbers use $r$. The growth $\\mu$ does not appear in the formula." },
      ],
    },
    {
      question: "A share stands at 100. Under Q it ends the year below 80 with a probability of 10.3%. A risk report needs the chance of that event. What do you write?",
      options: [
        { text: "10.3%, because it comes from market prices", why: "It is a weight for pricing. Bad years count more in it than they happen." },
        { text: "10.3% divided by the discount factor", why: "Discounting moves money through time. It does not turn one kind of probability into the other." },
        { text: "An estimate under P, with its uncertainty", correct: true, why: "With a real growth of 12% it would be 5.3%. The growth is uncertain, and the report should say so." },
      ],
    },
  ],
  cards: [
    { id: "11.3/theta", front: "What is $\\theta$ in this lesson, and what does it measure?", back: "$\\theta = (\\mu - r)/\\sigma$, the **market price of risk**: extra growth above the bank per unit of volatility." },
    { id: "11.3/weight", front: "Which weight turns P into Q in the Black-Scholes model?", back: "$\\frac{d\\mathbb Q}{d\\mathbb P} = e^{-\\theta B_T - \\theta^2T/2}$. It averages 1 under P, and good years get less if $\\mu > r$." },
    { id: "11.3/stays", front: "What does the change from P to Q leave as it is?", back: "The paths, the volatility, and the list of what is possible. Only the probabilities change, and with them the average growth." },
    { id: "11.3/why", front: "Why is the price an average under Q?", back: "Under Q the discounted value of the copy is a **martingale**. So its value today is the average of what it is worth at the end, and that is the payoff." },
    { id: "11.3/slide", front: "Where does the term $S\\,N(d_1)$ come from?", back: "Counting each future by its share price multiplies the bell by $e^{sz - s^2/2}$ with $s = \\sigma\\sqrt T$. That slides it by $s$." },
    { id: "11.3/formula", front: "Give the Black-Scholes price of a call and its two numbers.", back: "$C = S\\,N(d_1) - Ke^{-rT}N(d_2)$, with $d_2 = \\frac{\\log(S/K) + (r - \\sigma^2/2)T}{\\sigma\\sqrt T}$ and $d_1 = d_2 + \\sigma\\sqrt T$. No dividends, European." },
    { id: "11.3/limit", front: "When do weights stop working in practice?", back: "When Q lives where the sample has no draws. For a drift, $n$ draws are worth about $n\\,e^{-\\theta^2T}$. A change of volatility over many steps leaves next to nothing." },
  ],
  model: {
    title: "Risk-neutral pricing in the Black-Scholes model",
    decision: "What a claim costs, from paths of the real world or from paths that grow at the bank rate.",
    equation: "V_0 = e^{-rT}\\,\\mathbb E^{\\mathbb Q}[g(S_T)] = e^{-rT}\\,\\mathbb E^{\\mathbb P}\\bigl[e^{-\\theta B_T - \\theta^2T/2}\\,g(S_T)\\bigr]",
    assumptions: "No arbitrage (reasonable). Constant rate (doubtful). Constant growth (doubtful, and harmless for the price). Constant volatility and no jumps, so that every claim has a copy (false).",
    check: "Weighted real years and years with growth r both give 10.4506, 5.5735 and 0.5323 within two standard errors. The weighted, discounted share averages 100 after every quarter.",
    matters: "The volatility and the bank rate. The real growth does not matter for the price, but a large θ makes weighted samples nearly worthless.",
    trust: "It for any payoff that a self-financing strategy can copy, and for finding a price when there is no formula.",
    doubt: "It as a forecast of what will happen, and when the claim cannot be copied, because then Q is not the only choice.",
  },
};
