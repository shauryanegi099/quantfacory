import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What does it mean that the implicit scheme is stable for every time step?",
      options: [
        { text: "Its result is right for every time step", why: "With five steps for a year the put is 0.19 too cheap in this lesson. Stable is not the same as accurate." },
        { text: "Errors do not grow, so a long step gives a wrong but sensible number", correct: true, why: "How wrong depends on the step: the time error falls only in proportion to its length." },
        { text: "You may choose any distance between the nodes", why: "The distance has an error of its own. And with a strong drift it still has a limit, $\\Delta x \\le \\sigma^2/\\lvert m\\rvert$." },
      ],
    },
    {
      question: "Crank-Nicolson with long steps gives a good price and a gamma that jumps from node to node. Why?",
      options: [
        { text: "It hardly damps the shortest wave, which the kink of the payoff brings in", correct: true, why: "Its factor for this wave is close to $-1$. The price hides a small zigzag, and gamma divides it by the square of a small distance." },
        { text: "It is unstable", why: "Then the zigzag would grow. Here it shrinks, only too slowly." },
        { text: "Gamma does not exist at the strike", why: "It does not at expiry. A year before, it is a smooth curve with the value 0.019." },
      ],
    },
    {
      question: "Why do a few implicit half steps at the start not spoil the second order of Crank-Nicolson?",
      options: [
        { text: "Because implicit steps are of second order too", why: "They are of first order. A whole run of them has an error in proportion to the step." },
        { text: "Because the payoff is known exactly at expiry", why: "It is, but every scheme starts from it, also those of first order." },
        { text: "Because their number is fixed", correct: true, why: "One implicit step makes an error of the order $\\Delta\\tau^2$. Four of them do so too. Only a number that grows like $1/\\Delta\\tau$ would cost an order." },
      ],
    },
    {
      question: "A program solves each step of an American put as if it were European and then takes the maximum with the payoff. Which option does it price, apart from the other errors?",
      options: [
        { text: "One that can be exercised only at the end of each step", correct: true, why: "This is a Bermudan option. It is worth less than the American one, and the gap closes in proportion to the step." },
        { text: "The American option, because the maximum is what exercise means", why: "The neighbours have already used the values from before the maximum. They do not hear of it in this step." },
        { text: "A European option", why: "The maximum does bring in early exercise, on a few dates." },
      ],
    },
    {
      question: "The solver with a floor passes the grid only once down and once up. When may you use it?",
      options: [
        { text: "Always, because the system has three diagonals", why: "Without the floor that would be enough. With the floor the order of the passes matters." },
        { text: "Only for European options", why: "For those you need no floor at all." },
        { text: "If exercise is best on one side of a single line, as for a put with a positive rate", correct: true, why: "The pass with the floor has to begin on the side where the option is used. The distance between the nodes must also be small enough for the drift. With two exercise lines use sweeps, or two passes as in the paper named in the lesson." },
      ],
    },
  ],
  cards: [
    { id: "15.7/three", front: "Explicit, implicit, Crank-Nicolson: where does each take the changes?", back: "At the start of the step, at its end, and as the average of the two. The time errors are of first, first and second order." },
    { id: "15.7/factor", front: "What do the implicit scheme and Crank-Nicolson do to the shortest wave?", back: "They multiply it by $1/(1+4\\lambda)$ and by $(1-2\\lambda)/(1+2\\lambda)$. For long steps the first goes to 0, the second to $-1$." },
    { id: "15.7/limit", front: "Up to which step does Crank-Nicolson have no negative weight?", back: "Up to twice the limit of the explicit scheme. It is an explicit half step followed by an implicit half step, and the explicit half needs $\\Delta\\tau(\\sigma^2/\\Delta x^2 + r) \\le 2$." },
    { id: "15.7/repair", front: "How do you get a smooth gamma from Crank-Nicolson with long steps?", back: "Make the first two steps implicit, cut into four halves. The zigzag of the kink is gone, and the order stays two." },
    { id: "15.7/solve", front: "How much work is a three-diagonal system with $n$ unknowns?", back: "About $8n$ operations: one pass that removes the neighbour on one side, one pass back that fills in the values." },
    { id: "15.7/early", front: "What is wrong with taking the maximum after each implicit step?", back: "It prices exercise at the end of the steps only. The result is too low, with an error of first order in the time step." },
  ],
  model: {
    title: "Crank-Nicolson with early exercise inside the step",
    decision: "The value, the gamma and the exercise line of an American put, also when the volatility changes with the date.",
    equation: "x \\ge g, \\quad Ax \\ge d, \\quad (x-g)\\cdot(Ax-d) = 0",
    assumptions: "The volatility is a known function of the date (doubtful). There is one exercise line (reasonable for a put with a positive rate). No jumps (false in report weeks).",
    check: "40 steps give 6.085 for the American put, and the reference is 6.0904. The three conditions hold at every node, to within rounding.",
    matters: "The first few steps, for gamma. Then where the maximum is taken: 0.018 against 0.006 with 40 steps.",
    trust: "The price if half the time step hardly changes it, and gamma if it is smooth from node to node.",
    doubt: "A long time step just because nothing explodes. And one exercise line if rates are negative.",
  },
};
