import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Calls with strikes 200 and 210 cost 9.00 and 6.00. There is no interest. What is in these two prices?",
      options: [
        { text: "The chance of ending above 210 is at most 30%, and the chance of ending above 200 at least 30%", correct: true, why: "The slope is $-3/10$. It lies between the slopes at the two strikes, so 30% lies between the two chances." },
        { text: "The density at 205 is 0.3", why: "One difference gives a chance. A density needs a second difference, so three prices." },
        { text: "The price will fall with a chance of 70%", why: "The strike 200 need not be today's price, and these are chances for pricing, not a forecast." },
      ],
    },
    {
      question: "The density read from call prices at one expiry is a density under which probability?",
      options: [
        { text: "The real one, because the prices are real", why: "Real prices contain what people pay to avoid bad cases. That part is not a chance." },
        { text: "The pricing probability $\\mathbb Q$", correct: true, why: "Prices are discounted averages under $\\mathbb Q$. Turning them around gives back $\\mathbb Q$ and nothing else." },
        { text: "The Black-Scholes one", why: "No model was used. The density can have any shape, with fat tails or two hills." },
      ],
    },
    {
      question: "You halve the distance between the three strikes. The errors of the prices stay the same. What happens to the error of the density?",
      options: [
        { text: "It is halved, because the picture is finer", why: "The bias gets smaller. The noise does the opposite." },
        { text: "It doubles", why: "That would be true for a slope, which is divided by $h$. The bend is divided by $h^2$." },
        { text: "It is four times as large", correct: true, why: "The noise is $\\sqrt 6\\,\\varepsilon/(D h^2)$." },
      ],
    },
    {
      question: "The butterfly 95, 100, 105 has a price below zero. What does this say?",
      options: [
        { text: "The market expects no price near 100", why: "Then it would cost 0. No law gives a price below 0." },
        { text: "The three prices do not belong together", correct: true, why: "They are from different moments, one is wrong, or there is free money. The payoff of a butterfly is never negative." },
        { text: "The volatility is very low", why: "A low volatility makes some butterflies cheap, never negative." },
      ],
    },
    {
      question: "The lowest quoted strike is 6% below the forward. A chart shows the density down to 15% below. Where does that part come from?",
      options: [
        { text: "From the method that drew the curve", correct: true, why: "The prices fix only the total chance and the average shortfall below the lowest strike. The shape was added." },
        { text: "From the calls, which reach further down", why: "Below the lowest strike there are no calls either." },
        { text: "From put-call parity", why: "Parity links a put and a call at the *same* strike. It says nothing about strikes without quotes." },
      ],
    },
    {
      question: "Puts far below the forward have higher volatilities than puts near it. You compute $1 - N(d_2)$ with the volatility of a low strike. Compared with the chance of ending below it in the prices, this is",
      options: [
        { text: "the same, that is what $d_2$ means", why: "Only on a flat smile. Otherwise the volatility changes with the strike, and that adds to the slope of the price." },
        { text: "too small", why: "The slope of the smile is negative there, and it makes the true chance smaller than the shortcut, not larger." },
        { text: "too large", correct: true, why: "$\\mathbb Q(S_T > K) = N(d_2) - F\\sqrt T\\varphi(d_1)\\sigma'(K)$. With $\\sigma' < 0$ the chance above is larger, so the chance below is smaller." },
      ],
    },
  ],
  cards: [
    { id: "14.5/slope", front: "What is the slope of the line of call prices in the strike?", back: "Minus the discounted chance of ending above the strike: $C'(K) = -D\\,\\mathbb Q(S_T > K)$. For puts $P'(K) = D\\,\\mathbb Q(S_T \\le K)$. Slopes to the right of $K$." },
    { id: "14.5/bend", front: "State the Breeden-Litzenberger result with its conditions.", back: "$C''(K) = P''(K) = D\\,q(K)$. European options of one expiry, prices that are discounted averages under $\\mathbb Q$, $D$ known today, and a density $q$ that is continuous at $K$." },
    { id: "14.5/measure", front: "Is the density from option prices a forecast?", back: "No. It is a density under $\\mathbb Q$. It mixes chances with what people pay to avoid the bad cases, and one day's prices cannot separate the two." },
    { id: "14.5/noise", front: "Each price has an error $\\varepsilon$. What is the error of a density from three strikes a distance $h$ apart?", back: "$\\sqrt 6\\,\\varepsilon/(D h^2)$. Half the distance, four times the error. The bias, about $h^2 q''/12$, goes the other way." },
    { id: "14.5/range", front: "What is safer to read from option prices: a density at a point or the chance of a range?", back: "The chance of a range. It needs a first difference, with an error that grows like $1/h$, and not a second one, with $1/h^2$." },
    { id: "14.5/outside", front: "What do prices say about the law below the lowest strike $K_1$?", back: "Two numbers: the total chance (from the slope at $K_1$) and the average shortfall, $P(K_1)/D$. Not the shape." },
    { id: "14.5/smile", front: "Is $N(d_2)$, with the strike's own volatility, the chance of ending above $K$?", back: "Only on a flat smile. In general $\\mathbb Q(S_T>K) = N(d_2) - F\\sqrt T\\,\\varphi(d_1)\\,\\sigma'(K)$." },
  ],
  model: {
    title: "A probability law from option prices",
    decision: "Which chances may be quoted from a row of option prices, and with what error.",
    equation: "\\mathbb Q(S_T > K) = -\\frac{C'(K)}{D}, \\qquad q(K) = \\frac{C''(K)}{D}",
    assumptions: "European options and a known discount factor (reasonable). All prices from one moment (doubtful). Independent errors of neighbours (doubtful). A strike at every level (false).",
    check: "The values are never negative, add up to 1, have the forward as their mean, and are the same from puts and calls.",
    matters: "The distance between the strikes against the size of the price errors. With errors of 0.5 and strikes 100 apart, the density 6% below the forward is lost in noise.",
    trust: "Chances of ranges between quoted strikes, named as chances under Q.",
    doubt: "A density at a point, everything below the lowest strike except its total and its average, and every use as a forecast.",
  },
};
