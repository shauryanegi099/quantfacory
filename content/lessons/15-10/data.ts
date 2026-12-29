import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Why does one walk back find the slopes in all inputs?",
      options: [
        { text: "It bumps all inputs at the same time", why: "Then the effects would be mixed in one number, and you could not take them apart. Nothing is bumped here." },
        { text: "It carries the slope of the result in each line, and every input is a line", correct: true, why: "The question \"how does the result react to this line?\" is answered for all lines on the way, and the inputs are the last ones to be reached." },
        { text: "It works out the slopes only roughly", why: "They are exact up to rounding. The saving comes from work that is shared, not from precision that is given up." },
      ],
    },
    {
      question: "One interest rate moves the prices of 300 bonds, and you want all 300 slopes. Which way needs the least walks?",
      options: [
        { text: "Forwards, one walk", correct: true, why: "One input means one walk forwards, however many results there are." },
        { text: "Back, one walk", why: "One walk back starts from *one* result. With 300 results you would need 300 of them." },
        { text: "Both need 300 walks", why: "Forwards you follow the input. There is only one." },
      ],
    },
    {
      question: "A line $v$ is used in two later lines. In the walk back they hand it the parts 3 and 5. What is the slope of the result in $v$?",
      options: [
        { text: "5, the part that comes last", why: "That is what a program does that overwrites instead of adding. Both ways to the result count." },
        { text: "15", why: "Slopes are multiplied *along* one way. Between two ways they are added." },
        { text: "4, the average", why: "If $v$ moves, both later lines move at the same time. Their effects add up." },
        { text: "8", correct: true, why: "The chain rule adds up over all ways from $v$ to the result: $3 + 5$." },
      ],
    },
    {
      question: "What is $(3 + 1\\varepsilon)(4 + 0\\varepsilon)$, with $\\varepsilon^2 = 0$, and what does it mean?",
      options: [
        { text: "$12 + 4\\varepsilon$. The product is 12, and its slope in the first number is 4", correct: true, why: "$3 \\times 4 = 12$ and $1 \\times 4 + 3 \\times 0 = 4$. The rule for a product comes out on its own." },
        { text: "$12 + 0\\varepsilon$, because $1 \\times 0 = 0$", why: "The product of the two slopes belongs to $\\varepsilon^2$ and vanishes. The mixed terms stay." },
        { text: "$12 + 7\\varepsilon$, because value and slope are added", why: "The slope is $a'b + ab'$, which is $4 + 0$. With slopes 1 in both numbers it would be 7." },
      ],
    },
    {
      question: "A library gives a delta of exactly 0 for a contract that pays 10 above the strike. Which statement is right?",
      options: [
        { text: "The library has a bug", why: "It has found the slope of each step correctly. The step \"1 if above, else 0\" is flat." },
        { text: "More paths would show the true delta", why: "Every path reports 0. Their average is 0 for any number of paths." },
        { text: "It is the exact slope of the program on these paths, and not the slope of the price", correct: true, why: "The average of the slopes is not the slope of the average if the payoff jumps. Lesson 15.4 has the ways out." },
      ],
    },
    {
      question: "What does the walk back need that the walk forwards does not?",
      options: [
        { text: "A formula for the slope of the whole program", why: "Neither needs one. Both use only the slopes of the small steps." },
        { text: "The values of all lines, kept in memory until the end", correct: true, why: "The slopes on the arrows depend on these values, and they are needed in the opposite order. Forwards you can forget a line as soon as nothing uses it any more." },
        { text: "A small enough bump", why: "There is no bump in either of them." },
      ],
    },
  ],
  cards: [
    { id: "15.10/what", front: "What does automatic differentiation do, and how does it differ from a bump?", back: "It applies the chain rule to each small step of a program, with numbers. There is no bump, so there is no bump size to choose and no loss of digits." },
    { id: "15.10/forward", front: "Forward mode: what does one walk give, and when do you use it?", back: "The slopes of **all results in one input**. Use it for few inputs and many results, such as one share price and 500 options." },
    { id: "15.10/reverse", front: "Reverse mode: what does one walk give, and what does it cost?", back: "The slopes of **one result in all inputs**. The work is a few times that of the program, whatever the number of inputs. All lines must stay in memory." },
    { id: "15.10/add", front: "A line is used by several later lines. How does the walk back treat it?", back: "It **adds** the parts from all of them: $\\bar v_i = \\sum_{i \\to j} \\bar v_j\\,\\partial v_j/\\partial v_i$." },
    { id: "15.10/dual", front: "What is $f(a + a'\\varepsilon)$ for a dual number, and why?", back: "$f(a) + f'(a)\\,a'\\varepsilon$ for a differentiable $f$. All higher terms of the Taylor series contain $\\varepsilon^2 = 0$." },
    { id: "15.10/order", front: "A row of 100 numbers times twelve tables of 100 by 100: which end first, and why?", back: "Start with the **row**. Each product costs $100^2$, together 120,000. From the other end each costs $100^3$, together 11 million." },
    { id: "15.10/jump", front: "What does automatic differentiation say at a jump in the payoff?", back: "The slope beside the jump, for example 0 for a bet. That is exact for the program and wrong for the price. Look at the payoff first." },
  ],
  model: {
    title: "All Greeks from one walk back",
    decision: "Which months of volatility to hedge for a call on an average, and whether one walk back can replace a bump for each input.",
    equation: "\\bar v_i = \\sum_{i \\to j} \\bar v_j\\,\\frac{\\partial v_j}{\\partial v_i}, \\qquad \\bar x = 1",
    assumptions: "Every step has a slope at its value (reasonable). The payoff has no jump, so that the average of the slopes is the slope of the price (look at the contract). The volatility of each month is known today (false).",
    check: "On one path the slopes agree with the formula to the last digits. For 100,000 paths the twelve vegas add up to the vega of lesson 15.4, and all 14 slopes agree with bumps on the same paths.",
    matters: "The number of inputs and of results, which decides the direction. For a payoff with a jump, the width of the ramp.",
    trust: "The slopes as slopes of the program, for any number of inputs.",
    doubt: "A zero, a second slope, and the slope of anything that a loop has found.",
  },
};
