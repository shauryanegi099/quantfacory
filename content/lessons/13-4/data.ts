import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A contract pays $S_T$ less the lowest price of the year. On which path is it worth no more than the ordinary call with strike 100?",
      options: [
        { text: "On a path that falls first and rises later", why: "Here hindsight pays most: the strike moves down to the low, far below 100." },
        { text: "On a path that never falls below 100", correct: true, why: "Then the lowest price is today's price, 100, and both contracts pay the same." },
        { text: "On a path that dips to 95 in January and ends at 130", why: "Hindsight buys at 95 and gains 35. The ordinary call gains only 30." },
        { text: "On none, since it always pays more", why: "It never pays less. But it pays the same whenever the low is today's price." },
      ],
    },
    {
      question: "A call starts in one year, at the share price of that day. In the model with one constant volatility, how do you hedge it until then?",
      options: [
        { text: "With a fixed number of shares, bought today and left alone", correct: true, why: "On the start day the option is worth a fixed part of the share price. That many shares are worth exactly as much, whatever the price is then." },
        { text: "With no position at all, since the strike is not known yet", why: "The option will be worth more if the share is higher on the start day. So the risk is there from today." },
        { text: "By trading shares every day, as for an ordinary call", why: "There is no gamma before the start. The number of shares does not change with the price." },
      ],
    },
    {
      question: "Two models give the same prices today for all calls and puts that expire in one or in two years, at all strikes. What follows for a one-year call that starts in a year?",
      options: [
        { text: "Both give it the same price, because it can be built from the traded options", why: "It cannot be built from them. Its payoff needs two prices of the same path, the one after a year and the one after two." },
        { text: "Both give it the same price if neither of them allows arbitrage", why: "Neither of the two worlds in the lesson does. They agree on all these options and still differ, with 11.02 and 10.42." },
        { text: "They may differ, because each option of today depends on one date only", correct: true, why: "Today's options fix the law of the price on each date. They do not fix how the two dates belong together." },
      ],
    },
    {
      question: "One year of a ratchet pays the rise, at least 0 and at most 8%. You have sold it. Which change of the market hurts you most?",
      options: [
        { text: "All volatilities rise by two points together", why: "This makes the piece a little cheaper. It is even a small gain for you." },
        { text: "The volatility at the cap falls by two points, the one at the start stays", correct: true, why: "You are short the option at the start and long the one at the cap. The one you own loses value, and the piece goes from 3.67 to 4.47." },
        { text: "The share falls by 10% before the year begins", why: "The piece starts at the price of its first day. Where that price is does not matter for it." },
      ],
    },
    {
      question: "A contract says: \"lowest daily close\". You price it with the lowest price of every moment. What happens?",
      options: [
        { text: "The price is too high", correct: true, why: "Closes miss the lows between them. The right to buy at the lowest close is worth 16.62, not 17.22." },
        { text: "The price is too low", why: "The lowest price of every moment is never above the lowest close. So the payoff you price is larger than the one in the contract." },
        { text: "The error is far below one percent", why: "It is 0.6 on 17, or more than three percent." },
      ],
    },
  ],
  cards: [
    { id: "13.4/lookback", front: "What is the right to buy at the lowest price of the time $T$ worth?", back: "$S - e^{-rT}\\,\\mathbb E^{\\mathbb Q}[\\min S_t]$, without dividends. In the base example 17.22, where the ordinary call costs 10.45." },
    { id: "13.4/double", front: "For a price without a trend and with steps in money, how much is hindsight worth?", back: "Exactly two ordinary options at the money. By reflection, the depth of the low has the law of $\\lvert X_T - X_0\\rvert$." },
    { id: "13.4/later", front: "What does a call cost that starts at $t_1$ with strike $S_{t_1}$, for one constant volatility?", back: "The same as a call of the same length that starts today at the money. Hedge until $t_1$: a fixed number of shares, no gamma." },
    { id: "13.4/not-fixed", front: "Why do today's options not fix the price of a forward-start option?", back: "Each of them depends on the price on one date. The forward-start option needs the law of the *ratio* of two dates, which is the smile of the later day." },
    { id: "13.4/piece", front: "Take one capped piece of a cliquet apart.", back: "$\\min(\\max(R,0),c) = \\max(R,0) - \\max(R-c,0)$. A call spread that starts later: short the slope of the forward smile if you have sold it." },
    { id: "13.4/cap", front: "What does a cap do to the vega of a ratchet?", back: "It takes most of it away, and can turn its sign. What remains is a position in the **slope** of the later smile." },
  ],
  model: {
    title: "A capped ratchet",
    decision: "The price at which to sell the sum of capped yearly rises, and the reserve on top of it.",
    equation: "V = N\\sum_i \\mathbb E^{\\mathbb Q}\\bigl[e^{-rt_i}\\bigl(c_{t_i}(1) - c_{t_i}(1+\\text{cap})\\bigr)\\bigr]",
    assumptions: "The credits are based on a fixed amount (reasonable, if the contract says so). The bank rate is constant (doubtful). Each later year begins with the smile we put in (false).",
    check: "With a flat smile each piece costs the same call spread, 3.67. Without a cap it is the ordinary call, 10.45.",
    matters: "The slope between the start and the cap. Two points add 2.28 to 10.48. Two points on the level take away 0.13.",
    trust: "The splitting into call spreads, and the statement that the level of the volatility hardly matters.",
    doubt: "Any price that comes from today's options alone. They do not fix the smile of a later day.",
  },
};
