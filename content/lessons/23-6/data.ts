import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Why does a backward equation have two unknowns, Y and Z?",
      options: [
        { text: "Because there are two rates", why: "Even with one rate, or with none, there are two unknowns." },
        { text: "Because Y must fit the given end and still use only the past", correct: true, why: "Without the noise term Z dB, a random end value would force Y to look into the future." },
        { text: "Because the price and the volatility are unknown", why: "The volatility is given here. Z is the reaction of the value to the noise, that is, the hedge." },
      ],
    },
    {
      question: "The bank pays 2% and asks 6%. What is the seller's price of a put?",
      options: [
        { text: "The usual price at 2%", correct: true, why: "The copy is short of shares and lends. It never touches the higher rate." },
        { text: "The usual price at 6%", why: "The copy of a put never borrows, so the 6% never enter." },
        { text: "The average of the two", why: "Nothing is averaged. At each moment one of the two rates applies." },
      ],
    },
    {
      question: "Two contracts are priced with this model. What holds for the price of both together?",
      options: [
        { text: "It is always the sum of the two prices", why: "This holds only if the equation is linear, that is, with one rate." },
        { text: "It is at least the sum", why: "It is the other way round. What one hedge borrows, the other one may lend." },
        { text: "It is at most the sum", correct: true, why: "One copy may use the money of the other. In the lesson a spread costs 5.5 together and 7.2 apart." },
      ],
    },
    {
      question: "In a simulation, how do you find Z at one step?",
      options: [
        { text: "As the slope of the share price", why: "The share price is known. Z belongs to the value." },
        { text: "By a regression of the next value times the noise, divided by the step", correct: true, why: "The average of Y times ΔB, given today, is Z times the length of the step." },
        { text: "It is not needed", why: "The driver needs it: it says how much is held in shares, and so how much is owed." },
      ],
    },
    {
      question: "A seller charged the usual price at 2%, but borrows at 6%, and hedges a call well. What happens?",
      options: [
        { text: "The loss is nearly the same on every path", correct: true, why: "The hedge works. What is missing is the interest on the debt, and it is missing on each path." },
        { text: "The loss comes only if the share rises", why: "The copy owes money on every path, also when the share falls." },
        { text: "Gains and losses are equal on average", why: "In the lesson the average result is −2.2, far from 0." },
      ],
    },
  ],
  cards: [
    { id: "23.6/equation", front: "What is a backward stochastic differential equation?", back: "$dY = -f(Y,Z)\\,dt + Z\\,dB$ with $Y_T = \\xi$ given. The solution is the pair $(Y, Z)$." },
    { id: "23.6/meaning", front: "What do $Y$, $Z$ and $f$ mean in pricing?", back: "$Y$: value of the copy. $Z/\\sigma$: money in shares. $f$: costs per unit of time." },
    { id: "23.6/rates", front: "Driver if the bank pays $r$ and asks $R$?", back: "$f = -rY + (R-r)(Z/\\sigma - Y)^+$." },
    { id: "23.6/linear", front: "What does a linear driver give?", back: "The usual pricing: a discounted average, perhaps with another drift." },
    { id: "23.6/comparison", front: "What does the comparison theorem say?", back: "A larger end value or a larger driver gives a larger value at every earlier moment." },
    { id: "23.6/netting", front: "Why is the price of two contracts not the sum of the prices?", back: "The debt of one hedge can be paid with the savings of the other. So together they cost at most the sum." },
  ],
  model: {
    title: "Backward equation with two rates",
    decision: "What to charge for a contract if borrowing costs more than lending earns.",
    equation: "Y_t = \\xi + \\int_t^T f(Y_s,Z_s)\\,ds - \\int_t^T Z_s\\,dB_s",
    assumptions: "The bank gives any amount at a fixed rate (doubtful). The hedge is changed without pause and without costs (false). The volatility is known (doubtful).",
    check: "With one rate it gives the plain average. For a call, two rates agree with the higher one alone. Simulation and tree agree.",
    matters: "The gap between the two rates, times the debt, times the time.",
    trust: "The direction and the size of the cost of borrowing, and that common hedging is cheaper.",
    doubt: "The third digit, and whether the client should pay for your bank account.",
  },
};
