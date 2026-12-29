import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A variance falls from 0.16 to 0.04. What happens to the size of its luck, $\\xi\\sqrt v$?",
      options: [
        { text: "It falls to a quarter", why: "That would be luck in proportion to $v$, as for a share price. Here it goes with the root." },
        { text: "It halves", correct: true, why: "$\\sqrt{0.16} = 0.4$ and $\\sqrt{0.04} = 0.2$." },
        { text: "It stays the same, $\\xi$ is a constant", why: "$\\xi$ is constant, but the luck of the path is $\\xi\\sqrt v$." },
      ],
    },
    {
      question: "$\\kappa = 1$, $\\theta = 0.09$, $\\xi = 0.4$, and the start is above zero. Does the path ever reach zero?",
      options: [
        { text: "No. $2\\kappa\\theta = 0.18 \\ge \\xi^2 = 0.16$", correct: true, why: "Feller's condition holds, and so the chance of ever reaching zero is 0." },
        { text: "Yes, because $\\xi = 0.4$ is larger than $2\\kappa\\theta = 0.18$", why: "The luck must be squared: $0.4^2 = 0.16$." },
        { text: "Rarely, since the condition holds only by a little", why: "The condition is a border. On its right side, zero is never reached, though paths may come very near." },
      ],
    },
    {
      question: "Feller's condition fails. What does the path do at zero?",
      options: [
        { text: "It stays there, since the luck is zero", why: "The luck is zero, but the pull is not. It pushes upwards with $\\kappa\\theta$ a year." },
        { text: "It may fall below zero", why: "At zero there is no luck that could take it down, and the pull points up." },
        { text: "It touches zero and leaves again, and all the time spent exactly at zero adds up to nothing", correct: true, why: "The pull $\\kappa\\theta > 0$ lifts it off at once." },
      ],
    },
    {
      question: "In a simulation of a variance, many paths end with the root of a negative number. What is the best first step?",
      options: [
        { text: "Leave out these paths and average the others", why: "The paths that fail are the low ones. In the animation the average of the others is about twice the truth." },
        { text: "Take smaller steps until it stops", why: "If Feller's condition fails, the true path reaches zero. Then finer steps do not save the paths." },
        { text: "Let pull and luck see 0 where the value is negative", correct: true, why: "No path is lost, and the average stays close to the truth, even with rather long steps." },
      ],
    },
    {
      question: "Which of these changes the *average* of $v_t$ after one year?",
      options: [
        { text: "The usual level $\\theta$", correct: true, why: "The mean is $\\theta + (v_0 - \\theta)e^{-\\kappa t}$." },
        { text: "The luck $\\xi$", why: "The luck has mean zero. It changes the spread and not the average." },
        { text: "Whether Feller's condition holds", why: "The formula for the mean is the same on both sides of the border." },
      ],
    },
    {
      question: "Why is the long-run distribution of a square-root process not normal?",
      options: [
        { text: "Because the pull is not proportional to the gap", why: "It is: $\\kappa(\\theta - X)$, as in the Ornstein-Uhlenbeck process." },
        { text: "Because the luck is small near zero and large far up, so the pile is pushed together on the left and stretched on the right", correct: true, why: "The result is a gamma distribution. It has nothing below zero and a longer tail above." },
        { text: "Because the path has jumps", why: "The path is continuous. Jumps come in lesson 8.8." },
      ],
    },
  ],
  cards: [
    { id: "8.4/equation", front: "Write the equation of a square-root process.", back: "$dX = \\kappa(\\theta - X)\\,dt + \\xi\\sqrt X\\,dB$ with $\\kappa, \\theta, \\xi > 0$. The luck fades as $X$ comes near zero." },
    { id: "8.4/feller", front: "State Feller's condition and what it gives.", back: "$2\\kappa\\theta \\ge \\xi^2$. Then a path that starts above zero never reaches zero (with probability 1)." },
    { id: "8.4/fails", front: "What happens at zero when Feller's condition fails?", back: "Zero is reached at some time with probability 1. The luck is zero there, and the pull $\\kappa\\theta$ lifts the path off. It comes back to zero again and again, but the time spent at zero adds up to 0." },
    { id: "8.4/why-root", front: "Why should the luck of a small group go with the root of its size?", back: "Many independent single decisions: their variances add. Four times the members, twice the luck." },
    { id: "8.4/mean", front: "Which part of the mean and the variance of $X_t$ depends on $\\xi$?", back: "Only the variance, which goes with $\\xi^2$. The mean is $\\theta + (x_0 - \\theta)e^{-\\kappa t}$." },
    { id: "8.4/simulation", front: "A step of the simulation lands below zero. What do you do?", back: "Keep the value, but let pull and luck see 0 in its place. Do not drop the path: that keeps only the high ones." },
    { id: "8.4/unique", front: "The root is too steep at 0 for the Lipschitz condition. Why is there still exactly one solution?", back: "In one dimension it is enough that $|b(x) - b(y)| \\le C\\sqrt{|x-y|}$, with a Lipschitz drift (Yamada and Watanabe)." },
  ],
  model: {
    title: "A variance with a pull and a floor",
    decision: "What the average variance of the next year is worth, after a shock.",
    equation: "dv = \\kappa(\\theta - v)\\,dt + \\xi\\sqrt v\\,dB",
    assumptions: "The variance is pulled to a fixed usual level (doubtful). Its luck goes with the root (doubtful). It moves without jumps (false in a sudden crisis).",
    check: "Average over the year, mean, and share below 0.01 within three standard errors of the exact values.",
    matters: "For the fair value: today's variance, the usual level, the speed. The luck changes only the risk.",
    trust: "The fair value for given inputs, and that failed paths must not be dropped.",
    doubt: "The measured luck and the measured speed. Nobody sees the variance itself.",
  },
};
