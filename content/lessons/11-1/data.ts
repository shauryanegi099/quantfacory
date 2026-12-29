import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A seller of a call holds the copy that the model prescribes. After the sale it turns out that the share grows at 25% a year and not at 5%. Volatility is as expected. What is the average result of the seller?",
      options: [
        { text: "A large loss, because most of the calls are used", why: "The call does pay out more often. But the shares in the copy rise as well, and the two effects cancel." },
        { text: "About zero", correct: true, why: "The copy follows the option whichever way the share goes. The growth rate is in both and drops out." },
        { text: "A gain, because the seller holds shares", why: "The gain on the shares only matches what the seller owes on the option. Only a mistake in the volatility, jumps or fees would be left over." },
      ],
    },
    {
      question: "You have one year of prices and may choose how often they are recorded. What do prices every minute improve noticeably, compared with daily prices, if the model is true?",
      options: [
        { text: "The estimate of the volatility only", correct: true, why: "Volatility is built from squared moves, and there are more of them. The growth rate uses only the first and the last price of the year." },
        { text: "The estimate of the growth rate only", why: "The log returns between the two ends add up to one number, however finely you cut the year. For growth, only more years help." },
        { text: "Both estimates", why: "This holds for independent draws of a fixed size. Here more prices mean smaller moves, and the error of the growth rate stays at $\\sigma/\\sqrt T$." },
      ],
    },
    {
      question: "A world with crashes and calmer days in between has the same yearly volatility as the model. For which contract is the model price furthest off, as a multiple?",
      options: [
        { text: "A one-year call at today's price", why: "Over a year the crashes blend with the small moves. The model price is 10.45 and the price with crashes 10.41." },
        { text: "The share itself", why: "The share costs what it costs in every model without arbitrage. It is the starting point, not something to be priced." },
        { text: "A one-week put 10% below today's price", correct: true, why: "Without a crash the price hardly ever gets there in a week. With crashes the put is worth about 630 times the model price." },
      ],
    },
    {
      question: "Two shares have the same volatility of 20% over four years. What follows about their largest daily falls?",
      options: [
        { text: "They must be about the same size", why: "That would be true if both followed the model. Volatility is an average size, and many small days with a few crashes can have the same one." },
        { text: "Nothing, before you look at the daily moves", correct: true, why: "In the animation, shares with equal volatility had worst days of very different sizes. One number cannot tell you the shape." },
        { text: "The share that rose more had the smaller fall", why: "All three shares in the animation ended at the same price. The size of the worst day has no fixed link with the total growth." },
      ],
    },
    {
      question: "In the model, what is the distribution of the price $S_T$ under P?",
      options: [
        { text: "Normal with mean $S_0e^{\\mu T}$", why: "The mean is right. But a normal price could fall below zero, and it is the logarithm that is normal." },
        { text: "Lognormal with $\\log(S_T/S_0)$ of mean $\\mu T$", why: "Close. Itô's lemma takes off half the variance: the mean of the log return is $(\\mu - \\frac12\\sigma^2)T$." },
        { text: "Lognormal with $\\log(S_T/S_0)$ of mean $(\\mu-\\frac12\\sigma^2)T$", correct: true, why: "The log return is $(\\mu-\\frac12\\sigma^2)T + \\sigma B_T$, and $B_T$ is normal with variance $T$." },
      ],
    },
    {
      question: "Which statement about the assumptions is part of the model?",
      options: [
        { text: "All traders agree on the growth rate of the share", why: "Nobody has to agree on $\\mu$, and the option price does not contain it. What they must agree on is the volatility." },
        { text: "Your debts have a limit, however clever the strategy", correct: true, why: "Without it, doubling after every loss would win for certain, and the model would contain free money." },
        { text: "The share price is equally likely to rise and to fall", why: "$\\mu$ may be any number, so the chances of a rise and a fall may differ. Only the random part of the move is symmetric." },
      ],
    },
  ],
  cards: [
    { id: "11.1/model", front: "Write down the Black-Scholes model for the share and the bank.", back: "Under P: $dS_t = \\mu S_t\\,dt + \\sigma S_t\\,dB_t$ and $dM_t = rM_t\\,dt$, with constants $\\mu$, $\\sigma > 0$ and $r$." },
    { id: "11.1/returns", front: "What does the model say about log returns?", back: "Over a time $t$ they are normal with mean $(\\mu - \\frac12\\sigma^2)t$ and variance $\\sigma^2t$, and independent of the past." },
    { id: "11.1/list", front: "Name the assumptions about trading.", back: "At any moment, any amount, also short. No costs, and trades do not move the price. One rate for lending and borrowing. Strategies see only the past, and debts have a limit." },
    { id: "11.1/free", front: "Which false assumption costs the hedged seller of an option nothing, and why?", back: "The **growth rate** $\\mu$. It moves the option and the shares in the copy alike." },
    { id: "11.1/jumps", front: "The model has no crashes. When does that ruin a price, and when not?", back: "It ruins **short, distant** options: only a crash gets there in time. For a one-year option near the forward price, crashes and small moves blend into one volatility." },
    { id: "11.1/history", front: "Why does a price history show $\\sigma$ well and $\\mu$ badly?", back: "Squared moves add up to $\\sigma^2T$, better with every finer cut. The growth uses only the first and last price, with an error of $\\sigma/\\sqrt T$." },
    { id: "11.1/judge", front: "How do you judge an assumption that you know is false?", back: "Break it on purpose and price **your contract** again. Harmless if the price hardly moves, dangerous if it moves by more than your margin." },
  ],
  model: {
    title: "The Black-Scholes market",
    decision: "Which assumptions deserve attention before a price is used for a given contract.",
    equation: "dS_t = \\mu S_t\\,dt + \\sigma S_t\\,dB_t, \\qquad dM_t = rM_t\\,dt",
    assumptions: "No arbitrage (reasonable). One constant rate and no dividends (doubtful, easy to repair). Free trading at every moment (doubtful). Constant volatility and no jumps (false).",
    check: "Averages give 10.4506 and 5.5735 to four digits. The share, priced as a claim on itself, costs 100. Simulated log returns have the mean and spread of the theorem.",
    matters: "It depends on the contract. Volatility and dividends for a one-year call, crashes for a one-week put 10% below the price.",
    trust: "It for contracts that feel the whole spread of the final price, with a strike near the forward price.",
    doubt: "It for short options far from the price, and in any test on daily moves: too many large days, and they come in groups.",
  },
};
