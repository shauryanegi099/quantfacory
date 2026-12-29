import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A maker is neutral to risk, has no costs and wants no profit. Some customers know the value. Why is there still a spread?",
      options: [
        { text: "Because the maker needs a salary", why: "This maker has no costs and wants no profit. The spread is there all the same." },
        { text: "Because a purchase raises the expected value, and a sale lowers it", correct: true, why: "The ask is the value given a purchase, the bid the value given a sale. They differ as soon as some customers know." },
        { text: "Because the price jumps during the day", why: "Nothing jumps in this model. The value is fixed from the start." },
      ],
    },
    {
      question: "In the model with two values, who pays for the gains of the informed customers?",
      options: [
        { text: "The maker, who loses on average", why: "The quotes are set so that the maker breaks even." },
        { text: "Nobody, since the price rises to the true value", why: "Every gain of one side of a trade is a loss of the other." },
        { text: "The customers who do not know", correct: true, why: "They pay the spread on trades that carry no news. In the cell the two sums are 5.06 and 5.07." },
      ],
    },
    {
      question: "The whole spread of a market is adverse selection. What does Roll's covariance show?",
      options: [
        { text: "Zero, although there is a spread", correct: true, why: "Each trade happens at the fair value after the trade. Fair values are a martingale, so their changes are not linked." },
        { text: "The full spread", why: "That holds if the value does not react to the trades." },
        { text: "A positive number, because the price follows the trades", why: "The price moves once, at the trade, and to the right place. Nothing is left for the next change." },
      ],
    },
    {
      question: "A maker without any news holds many shares. What do leaning quotes do?",
      options: [
        { text: "The bid falls and the ask rises", why: "A wider spread slows both sides down. It does not empty the shelf." },
        { text: "Both the bid and the ask fall", correct: true, why: "A lower bid keeps sellers away, and a lower ask brings buyers." },
        { text: "Both rise, to earn more on the shares held", why: "That would bring more sellers and fewer buyers, and fill the shelf further." },
      ],
    },
    {
      question: "Why does the formula of Avellaneda and Stoikov lean too far in the morning?",
      options: [
        { text: "It prices a share as if it had to be held until the evening", correct: true, why: "The reservation price is exact for a person who no longer trades. Later customers would take the shares long before." },
        { text: "It takes the spread of the price too large", why: "Both solutions use the same $\\sigma$." },
        { text: "It forgets that customers stay away from poor quotes", why: "That is in the model, through $k$. The point is how long a share is held." },
      ],
    },
    {
      question: "A maker earned 100 today: 40 from the spread and 60 from holdings. What do you conclude?",
      options: [
        { text: "The quotes are good, since both parts are positive", why: "The second part is the move of the price times what happened to be on the shelf." },
        { text: "Most of the day was a bet on the price that happened to win", correct: true, why: "In a price without direction the second part is zero on average. Tomorrow it may be −60." },
        { text: "The maker should hold more shares", why: "That would enlarge a bet that has no reason behind it." },
      ],
    },
  ],
  cards: [
    { id: "19.8/ask", front: "What is the ask of a maker who only wants to break even?", back: "$\\mathbb E[V \\mid \\text{buy}]$, the average value given that somebody buys." },
    { id: "19.8/spread", front: "Spread for two values $V_L, V_H$ at even odds, if a share $\\pi$ of customers knows?", back: "$\\pi\\,(V_H - V_L)$." },
    { id: "19.8/odds", front: "How do the odds of the high value change with a purchase in the two-value model?", back: "They are multiplied by $(1+\\pi)/(1-\\pi)$. A sale divides by the same. Only purchases minus sales counts." },
    { id: "19.8/parts", front: "What are the two parts of a maker's money?", back: "The distance to the middle price on each trade, and the moves of the middle price times the shares held." },
    { id: "19.8/reservation", front: "The reservation price with $q$ shares on the shelf, and when is it exact?", back: "$r = S - q\\gamma\\sigma^2(T-t)$. Exact for exponential utility, a normal price without drift, and somebody who does not trade again." },
    { id: "19.8/conditions", front: "The conditions behind the Avellaneda-Stoikov quotes?", back: "Exponential utility, a price without drift and jumps, Poisson customers at the rate $Ae^{-k\\delta}$ on each side, nobody informed. The formula is an approximation, good near the end of the day." },
    { id: "19.8/roll", front: "Which part of a spread makes trade prices bounce?", back: "The part that pays for costs or risk. The part that pays for adverse selection moves the price for good." },
  ],
  model: {
    title: "A market maker's two prices",
    decision: "Where to put bid and ask after each trade, given what the trade says and what is on the shelf.",
    equation: "\\text{ask} = \\mathbb E[V \\mid \\text{buy}]; \\qquad r = S - q\\,\\gamma\\sigma^2(T-t)",
    assumptions: "Two values and a known share of informed customers (false). Customers fall off exponentially with distance (doubtful). No drift and no jumps (doubtful). The two problems can be solved one by one (false).",
    check: "In 40,000 markets the maker earned −0.014 ± 0.027, and prices equal the average value of the shares sold at them. The exact quotes give the highest certainty equivalent of three rules.",
    matters: "The share of customers who know, and how soon the next customers take the shares off your hands.",
    trust: "The two directions: with the trade, and against the shelf.",
    doubt: "The size of the lean from the short formula with much time left, and any quote when news is due.",
  },
};
