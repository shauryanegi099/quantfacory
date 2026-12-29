import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A stock has a simple return of 20%. Use two terms of the Taylor series to estimate its log return.",
      options: [
        { text: "0.20", why: "That is the first term only. It ignores the bend, which is worth 0.02 here." },
        { text: "0.18", correct: true, why: "$R - R^2/2 = 0.20 - 0.02 = 0.18$. The exact value is 0.182." },
        { text: "0.16", why: "This takes away the whole square, 0.04. The second term is **half** the square." },
      ],
    },
    {
      question: "You estimate a change with slope and bend. You now halve the size of the move. What happens to the error of the estimate?",
      options: [
        { text: "It halves", why: "An error that halves with the move would mean that even the slope was wrong." },
        { text: "It falls to about a quarter", why: "That is the error when you use the slope alone. With the bend included, the first missing term has a cube in it." },
        { text: "It falls to about an eighth", correct: true, why: "The first missing term is $f'''h^3/6$, and $(1/2)^3 = 1/8$." },
      ],
    },
    {
      question: "You sold an option and hold exactly delta shares against it. The stock moves by 3, and you do not know which way. What is your result, ignoring the passing of time?",
      options: [
        { text: "A small loss", correct: true, why: "The slope cancels and the bend does not. You are short the bend, and $-\\frac12\\Gamma\\,dS^2$ is negative for a move in either direction." },
        { text: "Zero, delta is hedged", why: "Delta takes care of the first term only. The square of the move is left." },
        { text: "A gain or a loss, depending on the direction", why: "Direction decides the sign of the first term, and that one is hedged. The square has no direction." },
      ],
    },
    {
      question: "Why can you not use $x - x^2/2 + x^3/3 - \\cdots$ to compute $\\log 3$, with $x = 2$?",
      options: [
        { text: "It needs more terms than a computer can add", why: "More terms make it worse. At $x = 2$ the terms grow: 2, 2, 2.67, 4, 6.4." },
        { text: "The logarithm of 3 has no exact value", why: "It does: about 1.0986. The trouble is with the series, not with the number." },
        { text: "The series only works up to a distance of 1", correct: true, why: "The logarithm runs off to minus infinity at $x = -1$. The series cannot reach further than that distance, on either side." },
      ],
    },
    {
      question: "A price makes 10,000 random steps of ±0.01 each. About how large are the sum of the steps and the sum of their squares?",
      options: [
        { text: "Both are close to 0, because everything cancels", why: "The steps cancel for the most part. The squares are all positive, so they cannot." },
        { text: "The sum is random with a typical size of 1, the squares add up to exactly 1", correct: true, why: "Each square is 0.0001 and there are 10,000 of them. The sum of the steps is random, with a typical size of $0.01\\times\\sqrt{10{,}000} = 1$." },
        { text: "The sum is 100, the squares add up to 1", why: "100 would need every step to go the same way." },
      ],
    },
    {
      question: "The straight line through a call price at 100 gives −2.29 when the stock is at 80. What does that tell you?",
      options: [
        { text: "The option has a negative value there", why: "An option is a right without a duty. Nobody would pay to get rid of it, so it is worth at least 0." },
        { text: "The slope at 100 was computed wrongly", why: "The slope is correct at 100. It becomes smaller on the way down, and the line does not know that." },
        { text: "80 is too far from 100 for the slope alone", correct: true, why: "The price curve bends. With the second term the estimate is 1.47, and the true value is 1.86." },
      ],
    },
  ],
  cards: [
    { id: "0.3/second-order", front: "Write the second-order Taylor estimate of $f(x+h)$.", back: "$f(x) + f'(x)\\,h + \\frac12 f''(x)\\,h^2$" },
    { id: "0.3/half", front: "Why is there a ½ in the second term? Think of a bus that speeds up.", back: "The extra speed grows from 0 to $ah$ during the time $h$. On average it is **half** of that, so the extra distance is $\\frac12 a h \\times h$." },
    { id: "0.3/log", front: "What are the first three terms of $\\log(1+R)$, and up to where does the series work?", back: "$R - \\frac{R^2}{2} + \\frac{R^3}{3}$. It works for $-1 < R \\le 1$." },
    { id: "0.3/error", front: "How does the error change when the move doubles: with the slope only, and with slope and bend?", back: "About **4 times** larger, and about **8 times** larger. The first missing term decides." },
    { id: "0.3/hedged", front: "What does a delta-hedged option seller lose when the stock moves by $dS$?", back: "About $\\frac12\\,\\Gamma\\,dS^2$ per option, whichever way the stock goes." },
    { id: "0.3/squares", front: "Why may ordinary calculus drop the second-order term, and why not for random paths?", back: "$n$ smooth steps of size $1/n$ have squares that add up to $1/n \\to 0$. $n$ random steps of size $1/\\sqrt n$ have squares that add up to **1**." },
  ],
  model: {
    title: "What is left after hedging the slope",
    decision: "How large a loss limit a desk needs for options it sold and delta-hedged.",
    equation: "V(S+dS) - V(S) \\approx \\Delta\\,dS + \\tfrac12\\,\\Gamma\\,dS^2",
    assumptions: "The price curve is smooth (reasonable until the last days). Moves are small (doubtful). Volatility and time stand still during the move (false). The hedge is not adjusted on the way (doubtful).",
    check: "The error of the estimate grows about 8 times when the move doubles, as a missing cubic term must.",
    matters: "The size of the move, because it is squared. Then the time left: the closer to expiry, the sharper the bend near the strike.",
    trust: "The estimate for moves of a few percent, a month or more before expiry.",
    doubt: "The estimate for a jump of 15%, or near the strike on the last day, where the bend has no limit.",
  },
};
