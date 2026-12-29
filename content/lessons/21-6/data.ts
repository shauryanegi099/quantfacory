import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A share at 80 pays no dividends, and interest is 5%. A contract pays 1 at the first touch of 100, for ever. What is it worth?",
      options: [
        { text: "0.80", correct: true, why: "A hundredth part of the share costs 0.80 and is worth 1 at the touch." },
        { text: "Less than 0.80, because of the interest", why: "Under the pricing measure the share grows at the same 5%. The two effects cancel, as the purchase of the share shows." },
        { text: "It depends on the volatility", why: "Volatility decides when the touch comes. The cost of the hedge does not contain it." },
      ],
    },
    {
      question: "The average of $X_t$ is 0 for every $t$. Is $X$ a martingale?",
      options: [
        { text: "Yes, this is the definition", why: "The definition asks for a flat forecast from every point, not only from the start." },
        { text: "Not necessarily", correct: true, why: "$B_t^3$ has the average 0 and the drift $3B_t\\,dt$." },
        { text: "Only if $X$ is Brownian", why: "Many other processes are martingales, for example $B_t^2 - t$." },
      ],
    },
    {
      question: "Volatility rises. Which of these contracts gets cheaper: a call, a put, or one that pays the root of the share price?",
      options: [
        { text: "The put", why: "Call and put rise by the same amount. Their difference does not contain the volatility." },
        { text: "The root", correct: true, why: "The root bends downwards, so more movement lowers its average." },
        { text: "None of them", why: "This holds only for payoffs that bend upwards." },
      ],
    },
    {
      question: "Share and strike are both 100, interest is 5%, and there are no dividends. You learn that analysts expect the share to rise by 20%. By how much is the one-year call dearer than the put?",
      options: [
        { text: "By 4.88, as before the news", correct: true, why: "$100 - 100\\,e^{-0.05}$. The forecast is in the share price or in nobody's price." },
        { text: "By about 20", why: "Call less put pays the final price less 100. But you can buy that payment today for 4.88." },
        { text: "You cannot say without the volatility", why: "You need it for each price, and not for the difference." },
      ],
    },
    {
      question: "The typical growth of a share is $\\nu = 4\\%$ a year. How long until it has doubled, on average?",
      options: [
        { text: "17.3 years, if the volatility is 20%, and longer if it is higher", why: "Given $\\nu$, the volatility changes the spread of the time and not its average." },
        { text: "17.3 years", correct: true, why: "$\\ln 2/0.04$. The path must climb by $\\ln 2$, and it climbs by 0.04 a year on average." },
        { text: "25 years", why: "This is $1/0.04$. A doubling is $\\ln 2 = 0.693$ on the logarithmic scale." },
      ],
    },
    {
      question: "Somebody gives you a formula for the price of a call. What do you check first?",
      options: [
        { text: "Its value for one set of numbers", why: "You would need a second source to compare it with." },
        { text: "Whether it contains the expected return", why: "It should not. But a formula without it can still be wrong in many ways." },
        { text: "Its ends: no volatility, endless volatility, strike 0, no time left", correct: true, why: "At each end you know the answer without a model, so each is a free test." },
      ],
    },
  ],
  cards: [
    { id: "21.6/touch", front: "What costs a contract that pays 1 when a share at $S$ first touches $H > S$, for ever and without dividends?", back: "$S/H$. Buy $1/H$ of the share. Volatility and interest do not matter." },
    { id: "21.6/fair", front: "How do you test in one line whether $f(t,B_t)$ is a martingale?", back: "$f_t + \\frac12f_{xx} = 0$ for all $t$ and $x$ (and $f$ must not grow too fast). A flat average is not enough: $B_t^3$." },
    { id: "21.6/double", front: "How long until a share has doubled, on average?", back: "$\\ln 2/\\nu$ with the typical growth $\\nu = \\mu - \\frac12\\sigma^2$. If $\\nu \\le 0$ the average is infinite." },
    { id: "21.6/power", front: "For which powers $p$ does more volatility lower the price of a contract on $S_T^p$?", back: "For $0 < p < 1$, where the payoff bends downwards. For $p = 0$ and $p = 1$ it has no effect." },
    { id: "21.6/limits", front: "Volatility without limit, no interest: price of call, put, digital?", back: "Call: the share price. Put: the strike. Digital: zero." },
    { id: "21.6/routine", front: "Which questions do you go through when an interviewer asks for a price?", back: "Which average is meant? Can I buy it? What has no drift? Which mirror helps? Do the ends agree?" },
  ],
  model: {
    title: "One at the first touch",
    decision: "What to quote for a contract that pays 1 when a share first stands at a given level.",
    equation: "V = \\mathbb E^{\\mathbb Q}\\bigl[e^{-r\\tau}\\bigr] = \\frac SH, \\qquad \\tau = \\min\\{t : S_t = H\\}",
    assumptions: "Any part of a share can be bought and held (reasonable). No dividends (doubtful). No jumps, and contract and share live for ever (false).",
    check: "First-step analysis on a grid of prices gives S/H without a random number.",
    matters: "An end date, dividends and jumps. Not the volatility, and not the interest rate.",
    trust: "The price as an upper bound for the seller, in every model.",
    doubt: "The price itself, if the contract ends. After ten years it is 0.39 and not 0.50.",
  },
};
