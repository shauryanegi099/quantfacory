import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You know a Brownian path at times 0 and 10. Where are you least certain about it?",
      options: [
        { text: "Just before time 10, because most time has passed", why: "That is right when only the start is known. Here the end is known too, and just before it the path must be close to it." },
        { text: "At time 5", correct: true, why: "The variance is $t(10-t)/10$. It is largest halfway, where it is 2.5, and zero at both ends." },
        { text: "It is the same at all times in between", why: "At both ends you know the value, so the uncertainty has to start and end at zero." },
      ],
    },
    {
      question: "The path ends far above its start. What does that do to the spread of the possible values halfway?",
      options: [
        { text: "Nothing. Only the average moves", correct: true, why: "The path less its straight line is independent of the end point. So the spread depends on the times and not on the values." },
        { text: "The spread is larger, because the path was wild", why: "The volatility is given. A far end point tilts all paths by the same line, and the distances from that line stay as they were." },
        { text: "The spread is smaller, because there was no time for detours", why: "It sounds right, but the detours around the line are exactly as large as before." },
      ],
    },
    {
      question: "Two known points of a standard Brownian path are a time $h$ apart. You draw the point in the middle. Which variance does it need around the average of the two?",
      options: [
        { text: "$h$", why: "That is the variance of the move over the whole gap when the end is not known." },
        { text: "$h/2$", why: "That is the variance of the move over half the gap when only the left point is known. The right point halves it once more." },
        { text: "$h/4$", correct: true, why: "$t(T-t)/T$ with $T = h$ and $t = h/2$ gives $h/4$. The standard deviation is $\\sqrt h/2$." },
      ],
    },
    {
      question: "What makes the lines of Lévy's construction settle on a path without gaps?",
      options: [
        { text: "The largest changes of the rounds add up to a finite number", correct: true, why: "Then the lines converge everywhere at the same speed. A limit of continuous curves in this sense is continuous." },
        { text: "Each round has fewer random numbers than the one before", why: "It has twice as many. They are smaller, and that wins." },
        { text: "The path becomes smooth after enough rounds", why: "It never does. It becomes rougher in each round and is still continuous." },
      ],
    },
    {
      question: "A barrier contract is watched all day long. You simulate one price a month and check only those. What happens to the price of a contract that ends when the barrier is touched?",
      options: [
        { text: "It is right on average, only noisy", why: "The mistake always goes the same way: touches between the dates are missed, and never invented." },
        { text: "It is too low", why: "Missed touches leave contracts alive that should have ended. That makes it look more valuable." },
        { text: "It is too high", correct: true, why: "Some paths touch the barrier between two dates and are counted as alive. More paths do not repair this. The bridge formula does." },
      ],
    },
  ],
  cards: [
    { id: "6.7/bridge", front: "Brownian motion with volatility σ is at x at time 0 and at y at time T. What is its law at time t in between?", back: "Normal with mean $x + \\frac tT(y-x)$ and variance $\\sigma^2\\,\\frac{t(T-t)}{T}$. The variance does not depend on x and y, and a constant drift plays no role." },
    { id: "6.7/tilt", front: "How do you make a Brownian bridge from a Brownian motion?", back: "Take away the straight line to its end: $b_t = B_t - \\frac tT B_T$. It is independent of $B_T$, because $\\operatorname{Cov}(b_t, B_T) = t - \\frac tT\\,T = 0$ and both are jointly normal." },
    { id: "6.7/covariance", front: "Covariance of a standard Brownian bridge on [0, T] at times s ≤ t?", back: "$\\operatorname{Cov}(b_s, b_t) = \\frac{s(T-t)}{T}$." },
    { id: "6.7/midpoint", front: "The midpoint rule for Brownian motion?", back: "Between $p$ and $q$, a time $h$ apart, the middle is $\\frac{p+q}{2} + \\sigma\\frac{\\sqrt h}{2}Z$ with a new standard normal $Z$." },
    { id: "6.7/levy", front: "Why does Lévy's construction converge to a continuous path?", back: "The changes of round $n$ have the size $2^{-(n+1)/2}$. The largest of $2^{n-1}$ of them is, from some round on, below $2\\sqrt{n\\ln 2}$ times that. These limits have a finite sum, so the lines converge uniformly." },
    { id: "6.7/barrier", front: "A path with constant volatility goes from x to y in time T, both above a level H. How likely did it touch H?", back: "$\\exp\\bigl(-\\frac{2(x-H)(y-H)}{\\sigma^2T}\\bigr)$. For prices, use logs. It needs a continuous path and the right volatility for that span." },
  ],
  model: {
    title: "Barrier crossed between two dates (Brownian bridge)",
    decision: "Whether to pay the asked price for a contract that ends when a barrier is touched.",
    equation: "p = \\exp\\Bigl(-\\frac{2\\,(x-H)(y-H)}{\\sigma^2\\,\\Delta t}\\Bigr)",
    assumptions: "The log price is a Brownian motion with a constant drift between two dates (reasonable for a short time on ordinary days). The barrier is watched all the time and the price does not jump (doubtful). The volatility of the span is known (false, it changes from day to day).",
    check: "Without drift the chance of a touch is twice the chance to end beyond the barrier. One step with a bridge reproduces it.",
    matters: "The volatility of the span. It is squared and stands in an exponent.",
    trust: "The correction from a few dates to all-day watching, for a given volatility.",
    doubt: "The chance for one particular day if you only know the average volatility, and any day with a jump.",
  },
};
