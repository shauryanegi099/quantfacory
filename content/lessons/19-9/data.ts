import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You decide to buy at 20.00. You start an hour later at 20.10 and pay 20.12 on average. Which price does the bill start from?",
      options: [
        { text: "20.10, because then the first order was sent", why: "This hides the cost of the hour. The price moved after your decision and before your order." },
        { text: "20.00, the middle price at the decision", correct: true, why: "The bill compares the real trade with the trade on paper. The late start cost 0.10 per share." },
        { text: "The average price of the whole day", why: "Your own trades move this average, and it says nothing about when you decided." },
      ],
    },
    {
      question: "In the model with proportional impact the position is three times as large. What happens to the best plan?",
      options: [
        { text: "It takes three times as long", why: "The impact bill and the variance both grow nine times, so the balance between them stays." },
        { text: "It gets faster", why: "That happens with a square root impact. Here both parts of the score grow by the same factor." },
        { text: "It sells the same fraction by each moment", correct: true, why: "$X$ is only a factor in front of the curve. The hurry $\\kappa$ does not contain it." },
        { text: "It becomes the even plan", why: "The even plan belongs to a risk aversion of zero." },
      ],
    },
    {
      question: "Why does the permanent impact play no part in the choice of the plan?",
      options: [
        { text: "Its cost is $\\frac12gX^2$ for every plan", correct: true, why: "Each share pays for the footprints of all shares before it, whenever they were sold." },
        { text: "It is always too small to matter", why: "It can be large. It is the same for all plans, and so it does not help to choose." },
        { text: "It comes back after the sale", why: "That is the temporary impact. The permanent one stays." },
      ],
    },
    {
      question: "The even plan has the lowest average bill. You bend it slightly towards selling earlier. What happens first?",
      options: [
        { text: "The average bill and the risk change at the same rate", why: "At its lowest point the average bill has slope zero." },
        { text: "The average bill jumps, because the first day is dear", why: "The bill is a smooth bowl around the even plan. A small bend costs very little." },
        { text: "The risk falls, and the average bill hardly moves", correct: true, why: "A small bend changes the average in second order and the variance in first order. So the frontier starts flat." },
      ],
    },
    {
      question: "By the square root law an order of 1% of the daily volume costs 10 basis points per share. What does an order of 4% cost?",
      options: [
        { text: "20 basis points per share", correct: true, why: "$\\sqrt4 = 2$. The whole bill is eight times as large, four times the shares at twice the cost." },
        { text: "40 basis points per share", why: "This is the proportional rule." },
        { text: "10 basis points per share, if you cut it into four", why: "The law is about the whole decision. Its pieces follow each other on one path of the price." },
        { text: "5 basis points per share", why: "Large orders cost more per share, only less than in proportion." },
      ],
    },
    {
      question: "A cost model is fitted to all past orders. Many of them were sent because a signal expected the price to move. What goes wrong?",
      options: [
        { text: "Nothing, the errors cancel when there are many orders", why: "Luck cancels. The signal's move always goes the same way, so it stays in the average." },
        { text: "The move that the signal foresaw is booked as impact", correct: true, why: "The price would have moved without the order. In the record of this lesson the fitted power fell from 0.49 to 0.25." },
        { text: "The orders are too small to fit anything", why: "Size is not the problem. You need to know why each order was sent." },
      ],
    },
  ],
  cards: [
    { id: "19.9/bill", front: "What is the implementation shortfall of a sale?", back: "The value on paper at the decision minus the money received. It holds spread and fees, impact, the market's moves while you wait, and what was not sold." },
    { id: "19.9/tradeoff", front: "What does a fast sale cost, and what a slow one?", back: "Fast: impact, for certain. Slow: risk, because the price moves while you hold. For the desk of the lesson five days saved 24,000 on average, with one standard deviation of 258,000." },
    { id: "19.9/plan", front: "The best plan of Almgren and Chriss?", back: "$x_t = X\\sinh(\\kappa(T-t))/\\sinh(\\kappa T)$ with $\\kappa = \\sqrt{\\lambda\\sigma^2/\\eta}$." },
    { id: "19.9/clock", front: "What sets the time scale of the best plan with proportional impact?", back: "$1/\\kappa = \\sqrt{\\eta/(\\lambda\\sigma^2)}$. More volatility or risk aversion: faster. More impact: slower. The size of the position: no change." },
    { id: "19.9/flat", front: "Why is the first bit of safety almost free?", back: "The even plan has the lowest average bill, so a small bend changes the bill in second order and the risk in first order." },
    { id: "19.9/root", front: "What is the square root law of impact, and where does it hold?", back: "$\\Delta = Y\\sigma\\sqrt{Q/V}$ for a whole order, between about 0.1% and 10% of the day's volume. Below, the impact is closer to proportional." },
    { id: "19.9/large", front: "With a square root impact, is a larger position sold faster or slower?", back: "Faster: the bill grows like $X^{3/2}$ and the variance like $X^2$." },
  ],
  model: {
    title: "Best plan for selling a large position",
    decision: "How many shares to sell in each part of the day.",
    equation: "x_t = X\\,\\frac{\\sinh(\\kappa(T-t))}{\\sinh(\\kappa T)}, \\qquad \\kappa = \\sqrt{\\lambda\\sigma^2/\\eta}",
    assumptions: "No drift over a few days (reasonable). Temporary impact in proportion to the speed (doubtful). Constant volatility and impact (doubtful). Nobody notices (false).",
    check: "A system of linear equations gives the same plan. The average and the spread of 100,000 simulated bills agree with the formulas.",
    matters: "Volatility, impact and risk aversion, only through one number, the hurry κ. The shape of the impact, as soon as the size changes.",
    trust: "The shape: more at the start, by a clock. A rough guess of the impact is enough for the plan.",
    doubt: "The bill of a single order, and a cost model used far from the sizes that it was fitted to.",
  },
};
