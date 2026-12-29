import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What is the risk-neutral weight $q$ made from?",
      options: [
        { text: "The share of past years in which the share rose", why: "That estimates $p$, the real chance." },
        { text: "The opinion of the average investor about the share", why: "Opinions act on the price of the share. $q$ only sees the price." },
        { text: "The price today, the possible outcomes and the interest rate", correct: true, why: "$q = (S_0e^{rT} - S_d)/(S_u - S_d)$. Nothing else goes in." },
      ],
    },
    {
      question: "Interest rates go up. The share price and its two outcomes stay the same. Then $q$ rises. What does that say about the real chance of a rise?",
      options: [
        { text: "Nothing", correct: true, why: "The share has to grow faster on average under Q to match the bank, so the weight moves. The real world has not changed." },
        { text: "It has risen by the same amount", why: "$q$ is not an estimate of $p$, so a change of $q$ is not news about $p$." },
        { text: "It has fallen", why: "There is no information about P in this at all." },
      ],
    },
    {
      question: "You want to know how likely it is that an option you sold will cost you money. Which weights do you use?",
      options: [
        { text: "Q, because options are priced under Q", why: "Q gave the price. How often something happens is a question about the real world." },
        { text: "P, because it is a question about what will happen", correct: true, why: "You need the real chance. It has to be estimated, and you should say how uncertain it is." },
        { text: "Either, they give the same answer", why: "In our example the call pays in 65% of years under P and has a weight of 50.4% under Q." },
      ],
    },
    {
      question: "A call earns 35.5% a year on average in the real world. The bank pays 5.1%. Is the call too cheap?",
      options: [
        { text: "Yes, nothing should earn that much more than the bank", why: "Under Q nothing does. In the real world people want to be paid for risk." },
        { text: "No, because its price equals the cost of its copy", correct: true, why: "The same average is available from shares and a loan. The call is a very risky investment, and its average reflects that." },
        { text: "Yes, the average payoff under P is higher than the price", why: "It is, and that alone is no arbitrage. In 35% of years you lose everything." },
      ],
    },
    {
      question: "You average real-world draws of a payoff and want the price. Rises have $p = 0.65$ and $q = 0.504$. What do you do with the years in which the share rose?",
      options: [
        { text: "Leave them as they are and discount", why: "That gives the discounted average payoff under P, 12.37 and not 9.59." },
        { text: "Throw some of them away until half are left", why: "It would come close here, but it throws data away. The weights use every year." },
        { text: "Count each of them $q/p = 0.78$ times", correct: true, why: "A rise is more common under P than its weight under Q, so each one counts less. A year with a fall counts 1.42 times." },
      ],
    },
  ],
  cards: [
    { id: "10.2/q", front: "Risk-neutral weight of a rise, one period, two outcomes?", back: "$q = \\dfrac{S_0e^{rT} - S_d}{S_u - S_d}$" },
    { id: "10.2/price", front: "How is a price written as an average?", back: "$V_0 = e^{-rT}\\,\\mathbb E^{\\mathbb Q}[V_T]$. It is the cost of the copy, sorted by outcome." },
    { id: "10.2/meaning", front: "In what sense is Q neutral about risk?", back: "Under Q every traded investment grows at the interest rate on average, as if nobody asked for a reward for risk." },
    { id: "10.2/not", front: "What is $q$ **not**?", back: "It is not a forecast, not the market's opinion about the chance of a rise, and not something you count in data. That is $p$." },
    { id: "10.2/weights", front: "How do you get a price from real-world averages?", back: "Multiply each outcome by $L = $ (weight under Q) / (chance under P). $V_0 = e^{-rT}\\,\\mathbb E^{\\mathbb P}[L V_T]$, and $\\mathbb E^{\\mathbb P}[L] = 1$." },
    { id: "10.2/jobs", front: "P or Q? (a) price, (b) number of shares to hold, (c) chance of a loss, (d) average profit of a strategy", back: "(a) and (b): Q. (c) and (d): P." },
  ],
  model: {
    title: "Risk-neutral weights in one period",
    decision: "Which set of probabilities to use for the question at hand.",
    equation: "q = \\frac{S_0e^{rT} - S_d}{S_u - S_d}, \\qquad V_0 = e^{-rT}\\bigl(q V_u + (1-q)V_d\\bigr)",
    assumptions: "Two outcomes (false). No arbitrage (reasonable). One interest rate (doubtful). The real chance p stays the same over the years (doubtful).",
    check: "The average under Q equals the cost of the copy for 500 random claims, and so does the reweighted average under P for every p.",
    matters: "The interest rate and the two outcomes move q. The real chance of a rise does not.",
    trust: "Q for prices and hedges.",
    doubt: "Any sentence that turns q into a forecast, and any estimate of p without its uncertainty.",
  },
};
