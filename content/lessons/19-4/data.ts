import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A price is a random walk with mean 0. You always hold one unit in the direction of the last 20 days. What is your average result?",
      options: [
        { text: "A small gain, because random walks show long trends", why: "The trends are there in the picture, but the next step does not know about them." },
        { text: "Zero before costs, and minus the costs after them", correct: true, why: "This is the empty market of lesson 19.2. The rule turns about 25 times a year and pays for each turn." },
        { text: "A loss before costs, because you buy after a rise", why: "Then the opposite rule would gain, and it has nothing to gain from either." },
      ],
    },
    {
      question: "You hold the whole move since the start, day by day. After a month the price is back where it started. What have you earned before costs?",
      options: [
        { text: "Nothing, since the price has not moved", why: "The total move is 0, but you held different amounts on the way." },
        { text: "It depends on the order of the moves", why: "The formula contains only the total move and the sum of the squares. The order drops out." },
        { text: "Minus half the sum of the squared daily moves", correct: true, why: "$\\frac12(X_T^2 - \\sum r_t^2)$ with $X_T = 0$." },
      ],
    },
    {
      question: "All shares share one mood that lasts for months, and nothing else has a memory. Their average returns are equal. What does ranking them by last month earn on average?",
      options: [
        { text: "Nothing", correct: true, why: "The mood is in the bought and in the sold shares. It drops out, and the rest has no memory." },
        { text: "The same as following each share", why: "Following earns the mood. The ranking has sold as much of it as it has bought." },
        { text: "More, because the market risk is gone", why: "The market risk is gone, and with it the only thing that could be foretold." },
      ],
    },
    {
      question: "A ranking by past returns earns money in your sample. What have you shown?",
      options: [
        { text: "That prices go on in their direction", why: "That is one of three sources. Different averages or links between shares give a profit too." },
        { text: "That the best shares of last month are the best companies", why: "Different averages are one possible source, and not the only one." },
        { text: "That own memory, links between shares and different averages have a positive sum, up to luck", correct: true, why: "The profit is $\\bar\\gamma - \\gamma_m + \\operatorname{Var}_i(\\mu_i)$. It does not tell you which part it came from." },
      ],
    },
    {
      question: "The market fell a lot, and now you rank shares by that period, buy the winners and sell the losers. What do you hold?",
      options: [
        { text: "A position without market risk, since as much is bought as sold", why: "The amounts are equal, the betas are not." },
        { text: "A bet that the market will not rebound", correct: true, why: "The losers are mostly shares with a high beta. You have sold them, so a jump of the market costs you money." },
        { text: "A bet that the market will rebound", why: "It would be one after a rise. After a fall the high betas are among the losers, which you have sold." },
      ],
    },
    {
      question: "You split a ranking profit with 240 months of data. Why does the part from different averages come out too large on average?",
      options: [
        { text: "Measured averages contain luck, and luck differs between shares", correct: true, why: "The variance of the measured averages is the true variance plus the variance of their errors." },
        { text: "Shares with high averages are more volatile", why: "Not in this market. All shares have the same volatility, and the part is still too large." },
        { text: "The error bars are too narrow", why: "Error bars do not move an estimate. The estimate itself is too large on average." },
      ],
    },
  ],
  cards: [
    { id: "19.4/account", front: "You hold the whole move so far, day by day. What do you earn over $T$ days before costs?", back: "$\\frac12\\bigl(X_T^2 - \\sum r_t^2\\bigr)$: half of the squared total move minus the sum of the squared moves. True for every path." },
    { id: "19.4/ratio", front: "Which number decides whether following or fading earns on average, for returns with mean 0 and equal variance?", back: "The variance ratio. Above 1 over the horizon the follower of the whole move earns, below 1 the fader, at 1 nobody." },
    { id: "19.4/two-rules", front: "What is the difference between momentum over time and momentum across shares?", back: "Over time holds each share by its own past return. Across holds it by its past return minus that of the average share. So the common part drops out." },
    { id: "19.4/sources", front: "Name the three sources of a ranking profit.", back: "The own memory of the shares, minus the memory of the average share (which holds the links between shares), plus the spread of their average returns." },
    { id: "19.4/leaders", front: "How can buying losers earn although no price turns round?", back: "Some shares lead and others follow. After a good month the leaders are the winners and the followers, still losers, rise next." },
    { id: "19.4/crash", front: "Why can a ranking lose a lot when a fallen market jumps?", back: "After a fall the losers are mostly shares with a high beta. They have been sold, and in the jump they rise most." },
    { id: "19.4/fade", front: "What does fading a gap earn per day, if the gap is a stationary AR(1) with mean 0?", back: "$(1-\\varphi)\\operatorname{Var}(u)$ on average, before costs. Fast return pays more. At $\\varphi = 1$ nothing is left." },
  ],
  model: {
    title: "Follow, fade or rank",
    decision: "Which rule on past returns fits the memory of a market, if any does.",
    equation: "\\text{across} = \\bar\\gamma - \\gamma_m + \\operatorname{Var}_i(\\mu_i)",
    assumptions: "Covariances between neighbouring months do not change (true only in made-up markets). Holdings grow with the past return (many rules use groups instead). All shares can be sold short at the same cost (doubtful).",
    check: "On 2,000 random walks the trend rule earns nothing before costs and loses its bill after them.",
    matters: "The kind of memory. The same ranking earns 50, 0 or −50 thousandths in worlds whose prices look alike.",
    trust: "The split as arithmetic, and the bill of a rule on random walks.",
    doubt: "The size of each source in 20 years of data, and any trend that was found by looking at a chart.",
  },
};
