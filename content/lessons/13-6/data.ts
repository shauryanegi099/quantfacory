import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Two shares become more correlated. Their volatilities stay as they are. Which position gains?",
      options: [
        { text: "The owner of the right to exchange one share for the other", why: "This right pays on the distance between the two. Shares that move together keep a small distance." },
        { text: "The owner of a call on their average", correct: true, why: "The average swings more when both shares rise and fall together. Its weights have the same sign, so the price rises with the correlation." },
        { text: "Both, because each of them owns an option", why: "The sign of the correlation is not the same for all options. For a difference it is turned round." },
      ],
    },
    {
      question: "Which statement about one call on the average and half a call on each of two shares (same strike) holds in every model?",
      options: [
        { text: "The call on the average costs at most as much", correct: true, why: "On each future the payoff of the average is at most the average of the payoffs. No volatility and no correlation is needed." },
        { text: "Both cost the same if the correlation is 1", why: "Only if both shares then always end on the same side of the strike. With 20% and 30% there is a small gap, 12.32 against 12.34." },
        { text: "The call on the average costs more, since it covers two shares", why: "Half a call on each covers two shares as well, and it does not let a loss count against a gain." },
      ],
    },
    {
      question: "A contract pays the price of a foreign share in home money, one for one. The share and the home price of foreign money are **positively** correlated. How does the fair fixed price compare with the forward price abroad?",
      options: [
        { text: "It is the same, since the exchange rate does not enter the payment", why: "It does not enter the payment, but it enters the hedge. The gains of each day must be changed." },
        { text: "It is higher", why: "This is the case of a negative correlation. The growth at home is $r_f - \\rho\\sigma_S\\sigma_X$." },
        { text: "It is lower", correct: true, why: "On days when the share rises, the hedge changes its gains at a good rate. The seller earns this small extra each day and can ask for less." },
      ],
    },
    {
      question: "Why does the foreign share not grow at the home rate $r$ under $\\mathbb Q$, the pricing measure at home?",
      options: [
        { text: "Because it is not a price in home money. Only $XS$ is an asset at home", correct: true, why: "Discounted prices of assets that trade at home have no trend. $S$ alone is a number in foreign money, and nobody at home can buy it for $S$ home coins." },
        { text: "Because foreign shares carry more risk", why: "Risk is never in the growth under a pricing measure. It is in the weights." },
        { text: "Because the foreign rate is always lower", why: "It may be higher or lower. The argument does not use it." },
      ],
    },
    {
      question: "You own a call on the higher of two prices and a call on the lower one, both with strike 100. What do you own?",
      options: [
        { text: "A bet on the correlation", why: "Each of the two depends on the correlation. In the sum it cancels." },
        { text: "A call on the average of the two, twice", why: "If one share ends at 130 and the other at 80, the two calls pay 30. The average is 105, and two calls on it pay 10." },
        { text: "The same as one ordinary call on each share", correct: true, why: "On each path the higher and the lower price are the two prices, in some order. So the payments add up to the same." },
      ],
    },
  ],
  cards: [
    { id: "13.6/basket", front: "Compare one call on the average of two shares with half a call on each.", back: "The call on the average costs at most as much, in every model. In the example 11.11 against 12.34." },
    { id: "13.6/sign", front: "Which way does the correlation count for the payoff $\\max(aS_1 + bS_2 - K, 0)$?", back: "The price rises with $\\rho$ if $a$ and $b$ have the same sign, and falls if they have opposite signs." },
    { id: "13.6/spread", front: "Which spread option has a formula of the Black-Scholes type, and which does not?", back: "The right to exchange ($K = 0$) has Margrabe's formula with the volatility of the ratio. With $K \\ne 0$ there is none, so we use a grid or a simulation." },
    { id: "13.6/quanto", front: "At which rate does a foreign share grow under the pricing measure at home?", back: "At $r_f - \\rho\\,\\sigma_S\\sigma_X$, because $XS$ must grow at $r$. Constant volatilities, no dividends." },
    { id: "13.6/leak", front: "Where does the correction of a quanto come from, in the hedge?", back: "Each day's gain in foreign money is changed at the new rate. The products of the two moves add up to $\\rho\\,\\sigma_S\\sigma_X$ a year." },
    { id: "13.6/best", front: "What do a call on the better and a call on the worse of two prices cost together?", back: "As much as one call on each. The correlation cancels." },
  ],
  model: {
    title: "Options on two prices",
    decision: "The price of a contract on two assets, and which way a wrong correlation hurts.",
    equation: "V = e^{-rT}\\,\\mathbb E^{\\mathbb Q}\\bigl[\\max(aS_1 + bS_2 - K, 0)\\bigr]",
    assumptions: "Each log price ends on a normal law with its own volatility (doubtful). One correlation links them, on calm days and on bad days (false).",
    check: "The exchange option from the grid is 10.5243, as Margrabe's formula says. Best and worst together cost two ordinary calls.",
    matters: "The sign of the weights, then the correlation. A change of 0.1 moves the right to exchange by 0.94 and the call on the average by 0.25.",
    trust: "The inequality between basket and parts, the sign of the correlation, and the growth of a foreign share at a fixed rate.",
    doubt: "Any price that depends on both assets falling hard on the same day.",
  },
};
