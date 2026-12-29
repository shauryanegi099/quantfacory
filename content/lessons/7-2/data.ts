import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A price goes 10, 12, 11. You hold 3 shares over the first move and 5 over the second. What is your gain?",
      options: [
        { text: "8", why: "That is $3 + 5$, one for each share. The moves are $+2$ and $-1$." },
        { text: "1", correct: true, why: "$3 \\times 2 + 5 \\times (-1) = 1$. Each position earns the move that comes after it was fixed." },
        { text: "4", why: "That is half of the 8 shares times the whole move of 1. The position changed on the way, so each move needs its own position." },
      ],
    },
    {
      question: "$B$ is a Brownian path with $B_0 = 0$, and $B_1 = 1.5$. What is $\\int_0^1 B_t\\,dB_t$ on this path?",
      options: [
        { text: "0.625", correct: true, why: "$\\frac12(1.5^2 - 1) = \\frac12 \\times 1.25$. For this integral you need only the end of the path and the time." },
        { text: "1.125", why: "That is $\\frac12 B_1^2$, the answer of school calculus. It belongs to positions read halfway through each move." },
        { text: "1.625", why: "That is $\\frac12(B_1^2 + 1)$. You get it when each position is read after its move." },
      ],
    },
    {
      question: "Which of these positions is *not* adapted?",
      options: [
        { text: "The highest value of the path so far", why: "At time $t$ you have seen the path up to $t$, so you know its highest value so far." },
        { text: "The value of the path an hour ago", why: "Old news is still known. A slow strategy is a possible one." },
        { text: "The highest value of the path over the whole year", correct: true, why: "In March you do not know what December brings. This position uses the future." },
      ],
    },
    {
      question: "On finer and finer pieces, why do the totals with the position before and after each move stay apart?",
      options: [
        { text: "Their difference is the sum of the squared moves, which tends to the time", correct: true, why: "After minus before is one move. Times the move again, that is a square, and lesson 6.4 says what the squares add up to." },
        { text: "Because finer pieces add more rounding errors", why: "The difference is there in exact algebra and has the same size for 100 or 100,000 pieces." },
        { text: "Because the positions themselves stay apart", why: "They do not. Each pair of positions gets closer and closer. There are more and more pairs, and that makes up for it." },
      ],
    },
    {
      question: "How is $\\int_0^T H_t\\,dB_t$ defined for a position that changes all the time?",
      options: [
        { text: "As the area between the path of $H$ and the time axis", why: "That is $\\int H_t\\,dt$. Here each value of $H$ is multiplied by a move of $B$, not by a length of time." },
        { text: "As $\\int_0^T H_t\\,B'_t\\,dt$, with the speed of the path", why: "A Brownian path has no speed at any time. This is why a new definition is needed." },
        { text: "As the limit of the gains of simple strategies that come closer and closer to $H$", correct: true, why: "The gains then come together in mean square, and the limit does not depend on which simple strategies you took." },
      ],
    },
    {
      question: "A backtest of a trend rule on a price without any trend makes money in every simulated year. What do you check first?",
      options: [
        { text: "Whether the price moves too much", why: "Larger moves make gains and losses larger. They do not remove the losing years." },
        { text: "Whether each position is multiplied by a move that came before it was known", correct: true, why: "A rule that reads the price after the move collects the squared moves. They are never negative." },
        { text: "Whether there were enough simulated years", why: "More years make the average more precise. A rule that never loses against pure noise is wrong with any number of years." },
      ],
    },
  ],
  cards: [
    { id: "7.2/simple", front: "What is the gain of a strategy that holds $\\xi_i$ from $t_i$ to $t_{i+1}$?", back: "$\\sum_i \\xi_i\\,(B_{t_{i+1}} - B_{t_i})$, where each $\\xi_i$ must be known at $t_i$." },
    { id: "7.2/definition", front: "How do you get from step strategies to the Itô integral of a position $H$?", back: "Take step strategies $H^n$ with $\\mathbb E\\int_0^T (H_t - H^n_t)^2dt \\to 0$. Their gains converge in mean square. The limit is the integral." },
    { id: "7.2/allowed", front: "Which two conditions must a position meet for the Itô integral of this lesson?", back: "It uses only what is known at the time (adapted, strictly: progressively measurable), and $\\mathbb E\\int_0^T H_t^2\\,dt$ is finite." },
    { id: "7.2/bdb", front: "What is $\\int_0^T B_t\\,dB_t$?", back: "$\\frac12(B_T^2 - T)$. The $-\\frac12T$ is what school calculus does not have." },
    { id: "7.2/three-points", front: "Add up $B\\,\\Delta B$ with $B$ read before, halfway and after each move. What are the three limits?", back: "$\\frac12(B_T^2 - T)$, $\\frac12B_T^2$ and $\\frac12(B_T^2 + T)$." },
    { id: "7.2/peeking", front: "How much does a trend rule gain on average, on a price without trend, if it reads the price after each move?", back: "Shares per unit of price times the expected sum of squared moves. All of it comes from peeking: read before the move, the average gain is 0." },
  ],
  model: {
    title: "The gain of a trading rule",
    decision: "Whether to believe the profit in a backtest of a rule that changes its position with the price.",
    equation: "\\text{gain} = \\sum_i \\xi_i\\,\\Delta S_i \\;\\approx\\; \\int_0^T \\xi_t\\,dS_t, \\qquad \\xi_i \\text{ known at } t_i",
    assumptions: "Each position is fixed before the move it earns (reasonable, if you check it). You can trade at the price you see, at no cost (doubtful). The price has no trend and moves of one typical size (doubtful). It never jumps and can be traded all the time (false).",
    check: "On a price without trend the average gain must be 0 within its standard error. Four times as many trades must halve the distance to the formula $\\frac12(X^2 - \\nu^2T)$ per share and unit of price.",
    matters: "The moment at which the price is read. Reading it a tenth of the way through each move already turns 0 into 400 a year. The number of trades does not change the average.",
    trust: "The bookkeeping: position before, times the move after.",
    doubt: "Any average gain it shows for a real price. A trend, a cost or a jump is not in it.",
  },
};
