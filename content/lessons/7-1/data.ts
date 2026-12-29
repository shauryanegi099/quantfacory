import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The side of a square goes from 20 to 23 and back to 20. The record adds up slope times move, with the slope before each move. How does it end?",
      options: [
        { text: "18 too low", correct: true, why: "Two moves of size 3 leave out two corners of 9. The record says $+120$ and then $-138$." },
        { text: "Exactly right, since the moves cancel", why: "The moves cancel, but the strips do not. The way back is taken with the longer side, so more is taken away than was added." },
        { text: "9 too low", why: "That is one corner. The way back leaves one out as well." },
      ],
    },
    {
      question: "A Brownian path starts at 0 and stands at 2 after one unit of time. Cut the time very finely and add up $2B\\,\\Delta B$. What do you get, about?",
      options: [
        { text: "4", why: "That is $B_1^2$, the answer of ordinary calculus. It leaves out the squared moves." },
        { text: "5", why: "The right correction in the wrong direction. The slope *before* each move falls short of the true change." },
        { text: "3", correct: true, why: "The sum tends to $B_T^2 - T = 4 - 1$. The missing 1 is the sum of the squared moves." },
      ],
    },
    {
      question: "A price follows a smooth curve. You cut time twice as finely. What happens to the error of \"slope times move\", about?",
      options: [
        { text: "It stays the same", why: "That happens on a Brownian path. On a smooth curve, half the time means half the move." },
        { text: "It halves", correct: true, why: "Each squared move is four times smaller, and there are twice as many of them." },
        { text: "It falls to a quarter", why: "That is one squared move. You also have twice as many." },
      ],
    },
    {
      question: "Why do the squared moves of a Brownian path not vanish when the pieces get finer?",
      options: [
        { text: "Over a short time $h$ the path moves by about $\\sqrt h$, not $h$", correct: true, why: "The square is then about $h$, and $T/h$ of them make $T$, for every $h$." },
        { text: "Because upward and downward moves do not cancel", why: "The moves themselves do cancel to a large extent. The squares cannot cancel on any path, smooth or not. What matters is their size." },
        { text: "Because the computer rounds small numbers", why: "The effect is there in exact algebra. Rounding is far smaller than it." },
      ],
    },
    {
      question: "A trader has sold the square of a price and holds $2S$ shares against it. They switch from trading daily to trading every minute. What happens to their yearly result?",
      options: [
        { text: "The loss goes to 0", why: "Each square gets smaller, but there are more of them in proportion." },
        { text: "The average loss stays, and the spread around it shrinks", correct: true, why: "The squares still add up to $\\nu^2T$. With $n$ trades the spread is $\\nu^2T\\sqrt{2/n}$." },
        { text: "The average loss grows with every trade", why: "Trading costs would do that, and we left them out. The squares alone add up to the same total." },
      ],
    },
    {
      question: "For which of these does the ordinary chain rule hold without any extra term?",
      options: [
        { text: "The exponential of a Brownian path", why: "The path is rough and the exponential is curved, so half the bend times the squared moves is left over." },
        { text: "The square of a price that follows a Brownian path", why: "This is the rink. The corners add up." },
        { text: "The square of a savings account that grows at a fixed rate", correct: true, why: "The account is a smooth function of time. Its squared moves add up to 0 in the limit." },
      ],
    },
  ],
  cards: [
    { id: "7.1/exact", front: "Write $b^2 - a^2$ as slope times move plus a leftover.", back: "$2a(b-a) + (b-a)^2$: two strips and a corner. The corner is never negative." },
    { id: "7.1/condition", front: "When does $\\sum f'(x_{t_i})\\,\\Delta x_i$ tend to the true change of $f$?", back: "For $f$ with two continuous derivatives and a continuous path, it is enough that the squared moves add up to something that tends to 0. Paths with a continuous derivative satisfy this." },
    { id: "7.1/brownian", front: "What does $\\sum 2B_{t_i}\\,\\Delta B_i$ tend to on a Brownian path with $B_0 = 0$?", back: "To $B_T^2 - T$, and not to $B_T^2$. The missing $T$ is the sum of the squared moves." },
    { id: "7.1/powers", front: "Add up $|\\Delta B|$, $(\\Delta B)^2$ and $|\\Delta B|^3$ over finer and finer pieces. What happens to each?", back: "The sizes grow without limit, the squares settle at the time $T$, the cubes vanish." },
    { id: "7.1/one-more", front: "Why does calculus on Brownian paths need the second Taylor term but not the third?", back: "A move is about $\\sqrt h$ and there are $T/h$ moves. Second-order terms add up to something of size $T$, third-order terms to something of size $\\sqrt h$." },
    { id: "7.1/hedge", front: "A trader owes $S_T^2$ and holds $2S$ shares, adjusted all the time. Without interest and costs, what do they lose?", back: "The sum of the squared moves. If $S = S_0 + \\nu B$, that is $\\nu^2T$, whichever way the price goes." },
  ],
  model: {
    title: "The seller of a squared price",
    decision: "What to charge for a contract that pays the square of a price, when the slope can be hedged with shares.",
    equation: "S_0^2 + \\sum_i 2S_{t_i}\\,\\Delta S_i - S_T^2 = -\\sum_i(\\Delta S_i)^2 \\approx -\\nu^2T",
    assumptions: "Shares can be adjusted daily (reasonable). No trading costs and no interest (doubtful). Moves have the same typical size in money at every price (doubtful). The size of the moves never changes and there are no jumps (false).",
    check: "On every path the loss equals the sum of the squared moves. Its average is $-\\nu^2T$ within one standard error, and on a smooth path it melts away.",
    matters: "The spread of the price, because it enters squared. Then the length of the contract. The number of trades changes only how certain the loss is.",
    trust: "The mechanism: whoever owes a curve that bends upwards and holds its slope pays the squares.",
    doubt: "The number 400. It assumes that next year moves as much as we guess today.",
  },
};
