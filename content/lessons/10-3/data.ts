import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "In which order does a tree find the price of an option?",
      options: [
        { text: "From today to the last day, along the most likely path", why: "The share prices grow that way. The values of the option cannot, because at the start only the end is known." },
        { text: "From the last day to today, one column at a time", correct: true, why: "On the last day the value is the payoff. Each earlier value needs the two values after it." },
        { text: "All paths at once, then it takes the largest", why: "There is no choosing in a European option. An average is taken, under Q." },
      ],
    },
    {
      question: "A share moves up with a real chance of 70% instead of 50% at every step. Its price today and its moves $u$ and $d$ are the same. What changes in the tree of the option?",
      options: [
        { text: "The values, but not the shares to hold", why: "Neither changes. The real chance is not used anywhere." },
        { text: "Everything", why: "Then the price would depend on opinions, and somebody could build the option for less." },
        { text: "Nothing", correct: true, why: "The hedge works on every path. How often each path comes is a question about P, and the price does not need it." },
      ],
    },
    {
      question: "The share rises, and the seller of a call follows the tree. What do they do?",
      options: [
        { text: "Buy more shares, with borrowed money", correct: true, why: "The higher the share, the more the call moves with it. No money comes from outside, so the loan grows." },
        { text: "Sell shares to take the profit", why: "Then the hedge would be too small for the next rise. For a call, shares are sold after a *fall*." },
        { text: "Nothing, the hedge was right at the start", why: "It was right for one step. After that the number of shares changes." },
      ],
    },
    {
      question: "A tree with three steps gives 11.04 for a call, and one with 200 steps gives 10.44. The market asks 10.45. What do you conclude?",
      options: [
        { text: "The call is 0.59 too cheap", why: "The difference comes from the coarse tree. Take more steps before you compare it with a price." },
        { text: "Trees do not work", why: "They do, if you give them enough steps. The error shrinks." },
        { text: "The market price fits the model, and three steps are too few", correct: true, why: "Most of the gap between 11.04 and 10.45 is an error of the coarse tree." },
      ],
    },
    {
      question: "A seller hedges by a tree with a volatility of 20%. The share then really moves with 28%. What is the most likely result?",
      options: [
        { text: "Zero, because the hedge is self-financing", why: "Self-financing means that no money is added. It does not mean that the result fits." },
        { text: "A loss, whichever way the share goes", correct: true, why: "At each step the seller buys higher and sells lower than the price allowed for." },
        { text: "A gain if the share falls, a loss if it rises", why: "That is the seller *without* a hedge. The hedged seller is exposed to the size of the moves, not to their direction." },
      ],
    },
  ],
  cards: [
    { id: "10.3/back", front: "The one line that prices a European claim on a tree?", back: "$V_k(S) = e^{-r\\Delta t}\\bigl(q\\,V_{k+1}(uS) + (1-q)\\,V_{k+1}(dS)\\bigr)$, starting from the payoff on the last day." },
    { id: "10.3/shares", front: "How many shares does the hedge hold at a node?", back: "$\\Delta_k(S) = \\dfrac{V_{k+1}(uS) - V_{k+1}(dS)}{(u-d)S}$, until the next step." },
    { id: "10.3/self", front: "What does **self-financing** mean?", back: "No money is added or taken out on the way. Every purchase of shares is paid for by the strategy's own loan." },
    { id: "10.3/moves", front: "Which moves fit a volatility $\\sigma$, and what must they satisfy?", back: "$u = e^{\\sigma\\sqrt{\\Delta t}}$, $d = 1/u$, with $d < e^{r\\Delta t} < u$. If not, $q$ falls outside 0 and 1." },
    { id: "10.3/risk", front: "What is a seller with a perfect tree hedge still exposed to?", back: "The **size** of the moves. If the real volatility is higher than that of the tree, they lose, whatever the direction." },
    { id: "10.3/nodes", front: "Why is a tree with 100 steps no problem, although it has $2^{100}$ paths?", back: "Up then down equals down then up, so there are only 5,151 nodes. Each needs one small sum." },
  ],
  model: {
    title: "Multi-step binomial tree",
    decision: "What to charge for a claim, and how many shares to hold at every date until it ends.",
    equation: "\\begin{gathered} V_k(S) = e^{-r\\Delta t}\\bigl(q\\,V_{k+1}(uS) + (1-q)\\,V_{k+1}(dS)\\bigr) \\\\ q = \\frac{e^{r\\Delta t} - d}{u-d} \\end{gathered}",
    assumptions: "Two moves of known size at each step (false for one step, better for many small ones). One volatility and one rate all the time (doubtful). Trading at every step without costs (doubtful).",
    check: "The hedge ends at the payoff on all eight paths, counting paths gives the same price, and the reference value 11.0439 comes out.",
    matters: "The volatility. The number of steps matters if it is small. The real chance of a rise does not matter.",
    trust: "The method, for any payoff and any rule you can write at a node.",
    doubt: "A price from a few steps, and a hedge whose volatility was guessed from one year of data.",
  },
};
