import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Which point does the counter 6 give in base 2?",
      options: [
        { text: "3/8", correct: true, why: "6 is 110. Mirrored at the point it is 0.011, which is $0/2 + 1/4 + 1/8 = 3/8$." },
        { text: "6/8", why: "This is 0.110, the digits without the mirror. It would put the points in their natural order, from left to right." },
        { text: "1/6", why: "The rule mirrors digits. It does not turn the number over." },
      ],
    },
    {
      question: "1,024 even points give payoffs with a spread of 14.6. Someone reports the error as 1.96 × 14.6/32 = 0.89. What is wrong?",
      options: [
        { text: "Nothing. The formula holds for all points", why: "It was derived for independent draws. These points are chosen with a view to each other." },
        { text: "The factor must be 2.13, not 1.96", why: "A Student factor belongs to a small number of independent results. There are none here yet." },
        { text: "The formula gives the error of random points. It says nothing about these", correct: true, why: "The payoffs spread as much as ever, because the same curve is looked at. How evenly the points lie does not enter the formula." },
      ],
    },
    {
      question: "Why does a random shift give an honest range?",
      options: [
        { text: "It makes the points less even, so that the usual formula holds again", why: "The points keep their pattern. The usual formula is still wrong within one shift." },
        { text: "Each shift gives an independent average that is right in the mean. A few of them show the spread", correct: true, why: "Each shifted point is uniform on its own. So each average is unbiased, and separate shifts are independent." },
        { text: "It removes the error of the points", why: "The error stays. The shift turns it into something that can be measured." },
      ],
    },
    {
      question: "Koksma's bound for the call payoff, as a function of u between 0 and 1, is infinite. What follows?",
      options: [
        { text: "Even points do not work for calls", why: "In the lesson they had a ninth of the random error for exactly this call. A bound is an upper limit, not a forecast." },
        { text: "The bound says nothing here. The error can still be small", correct: true, why: "The payoff has no upper limit as u goes to 1, so its way up is infinite. The bound is then empty, and the shifts have to tell you the error." },
        { text: "The price of the call is infinite", why: "The area under the curve is finite, 10.45. Only the way up to the top is infinite." },
      ],
    },
    {
      question: "A path needs 12 normals. Why does it help even points if the first normal fixes the end of the path?",
      options: [
        { text: "The paths then have a smaller variance", why: "Their law is the same in both orders. Random points give the same error for both." },
        { text: "The first directions of the points are filled best, and they now carry most of the luck", correct: true, why: "For the average of twelve months, two numbers carry 95% in place of 41%." },
        { text: "Fewer random numbers are needed", why: "There are still twelve. The last ones only matter less." },
      ],
    },
    {
      question: "Sixteen shifts of 1,024 points cost as much as 16,384 random paths. Which comparison is fair?",
      options: [
        { text: "The range from the shifts against the range from 1,024 random paths", why: "Then the even points would have used 16 times as much work." },
        { text: "The spread of one shift against the error of 16,384 random paths", why: "One shift has 1,024 points. The average of all sixteen has to be compared." },
        { text: "The range from the shifts against the range from 16,384 random paths", correct: true, why: "Both use 16,384 payoffs. In the lesson the ranges were ±0.011 and ±0.224." },
      ],
    },
  ],
  cards: [
    { id: "15.3/idea", front: "What do low-discrepancy points do better than random points?", back: "They leave no holes. 72 random points miss about 26 of 72 equal plots. 72 Halton points in the bases 2 and 3 miss none." },
    { id: "15.3/koksma", front: "State Koksma's inequality in one dimension, with its condition.", back: "Error $\\le D_n^* \\int_0^1 |f'(u)|\\,du$. The integral has to be finite. For a call payoff in $u$ it is not, and the bound says nothing." },
    { id: "15.3/no-bar", front: "Why may you not use $1.96\\,\\hat s/\\sqrt n$ for even points?", back: "The formula needs independent draws. It gives the error of random points, usually far too large, and it does not see how the points lie." },
    { id: "15.3/shift", front: "How do you get an honest range for even points?", back: "Shift all points by one random vector, modulo 1. Repeat with $R$ independent shifts. Use the spread of the $R$ averages with a Student t factor." },
    { id: "15.3/order", front: "Why does the order of the normals matter for even points and not for random ones?", back: "The first directions are filled best. Give them the numbers that decide most: the end of the path, then the middles (Brownian bridge). Random points treat all directions alike." },
    { id: "15.3/large-base", front: "What goes wrong with Halton points in many dimensions?", back: "Late directions use large primes. In the bases 29 and 31 the first points walk side by side, and 49 of 72 plots stay empty." },
  ],
  model: {
    title: "Asian call with shifted Halton points",
    decision: "Whether even points are worth using for a price that is needed again and again, and what error to print next to it.",
    equation: "\\hat C_r = \\frac1n\\sum_{i=1}^n f\\bigl((x_i + U_r) \\bmod 1\\bigr), \\qquad \\bar C \\pm t_{0.975,\\,R-1}\\,\\frac{s_R}{\\sqrt R}",
    assumptions: "Independent shifts (reasonable). Sixteen averages that are close enough to a normal law for a Student factor (doubtful, tested). A payoff whose luck sits in few directions (true for an average, with the end first).",
    check: "95% of 400 ranges from 16 shifts hold the known price of a call. The Asian price agrees with the value 6.156 of lesson 15.1.",
    matters: "The order of the normals, more than the number of points. After it, jumps in the payoff.",
    trust: "The range from the shifts, and the smaller error for payoffs that look at averages.",
    doubt: "Rates from textbooks. In many directions the proven bounds are far above any error that you see, and the gain has to be measured for each payoff.",
  },
};
