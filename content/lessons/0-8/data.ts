import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Soup at 80° stands in a room of 20°. After 15 minutes it is at 50°. How warm is it after 30 minutes?",
      options: [
        { text: "20°", why: "This takes away another 30 degrees. But the speed depends on the gap, and the gap is only half as large by then." },
        { text: "35°", correct: true, why: "The gap fell from 60 to 30 degrees, by half. In the next 15 minutes it halves again, to 15, and $20 + 15 = 35$." },
        { text: "40°", why: "This halves the temperature of 80°. What shrinks by a fixed factor is the gap to the room, not the temperature." },
      ],
    },
    {
      question: "What does the heat equation say about a stretch of the bar where the temperature rises in a straight line from left to right?",
      options: [
        { text: "It cools, because heat flows to the cooler side", why: "Heat does flow, but as much arrives from the warm side as leaves on the cool side. The temperature stays the same." },
        { text: "It warms up at the lower end", why: "Inside a straight stretch every point already equals the average of its neighbours. Change starts only where the line bends." },
        { text: "For the moment nothing changes there", correct: true, why: "A straight line has no bend, so $\\partial^2u/\\partial x^2 = 0$ and the speed of change is zero." },
      ],
    },
    {
      question: "A warm patch is 2 cm wide after 5 minutes, having started as a point. When is it 6 cm wide?",
      options: [
        { text: "After 45 minutes", correct: true, why: "The width grows with $\\sqrt t$. Three times the width needs nine times the time." },
        { text: "After 15 minutes", why: "This assumes that the width grows in step with time. After 15 minutes the patch is only $2\\sqrt3 = 3.5$ cm wide." },
        { text: "After 25 minutes", why: "This squares the 5 minutes. What must be squared is the factor by which the width grows, which is 3." },
      ],
    },
    {
      question: "A grid has $\\lambda = 0.4$. You halve the distance between the points and leave the time step alone. What happens?",
      options: [
        { text: "The error falls to about a quarter", why: "It would, if $\\lambda$ had stayed at or below one half. Here $\\lambda$ becomes 1.6." },
        { text: "The answer explodes", correct: true, why: "$\\lambda = D\\Delta t/\\Delta x^2$ grows four times, to 1.6. Above one half every point overshoots, and the saw grows with each step." },
        { text: "Nothing, only the picture gets finer", why: "The distance between points enters the rule through $\\lambda$. Changing it changes how far each point moves." },
      ],
    },
    {
      question: "How do you get the value of the solution at a point $x$ and a time $t$ without following every step?",
      options: [
        { text: "Average the starting values around $x$ with a bell of width $\\sqrt{2Dt}$", correct: true, why: "Every starting point sends out its own bell, and the bells add up. That is $\\mathbb E[u_0(x+\\sqrt{2Dt}\\,Z)]$." },
        { text: "Multiply the starting value at $x$ by $e^{-Dt}$", why: "That is the coffee cup, which only feels the room. A point of the bar feels its neighbours, so the values around it matter." },
        { text: "Average the starting values over the whole bar", why: "That is where a closed bar ends up after a very long time. At time $t$, points much further away than $\\sqrt{2Dt}$ hardly count yet." },
      ],
    },
    {
      question: "An option at the money with 16 days left is worth 4.00. Everything stays the same. What is it worth with 4 days left?",
      options: [
        { text: "1.00", why: "This lets the value fall in step with the time left. At the money it goes with the square root of the time." },
        { text: "3.00", why: "This takes a quarter of the value away for three quarters of the time. The square root of $4/16$ is one half." },
        { text: "2.00", correct: true, why: "$\\sqrt{4/16} = 1/2$. The bell of possible prices is half as wide, so the average payout is half as large." },
      ],
    },
  ],
  cards: [
    { id: "0.8/ode", front: "What is a differential equation, and what else do you need to solve one?", back: "An equation for an unknown function that involves its derivative. It gives the speed at every moment. You also need the **starting value**." },
    { id: "0.8/pull", front: "Solve $\\frac{dT}{dt} = -k(T - R)$ with $T(0) = T_0$.", back: "$T(t) = R + (T_0 - R)e^{-kt}$. The gap to the level $R$ shrinks by the same factor in every equal stretch of time." },
    { id: "0.8/heat", front: "Write down the heat equation and say it in words.", back: "$\\frac{\\partial u}{\\partial t} = D\\frac{\\partial^2 u}{\\partial x^2}$. The speed of change is $D$ times the **bend**. Bulges sink and hollows fill." },
    { id: "0.8/average", front: "How is the solution of the heat equation an average?", back: "$u(x,t) = \\mathbb E[u_0(x + \\sqrt{2Dt}\\,Z)]$. Average the starting values around $x$ with a bell of width $\\sqrt{2Dt}$." },
    { id: "0.8/root", front: "Heat spreads 1 cm in one minute. How long for 5 cm, and why?", back: "**25 minutes.** The width is $\\sqrt{2Dt}$, so it grows with the square root of time." },
    { id: "0.8/lambda", front: "What is $\\lambda$ in the neighbour rule, and how large may it be?", back: "$\\lambda = D\\,\\Delta t/\\Delta x^2$, at most **one half**. Above that, each point overshoots the average of its neighbours and the error grows with every step." },
    { id: "0.8/option", front: "In which sense is an option payoff a hot bar?", back: "The payoff is the starting temperature, and the time left is the time it has spread. Then $\\frac{\\partial V}{\\partial\\tau} = \\frac{\\sigma^2}{2}\\frac{\\partial^2V}{\\partial S^2}$ if the price moves like a bell of width $\\sigma\\sqrt\\tau$." },
  ],
  model: {
    title: "The payout of an option as spreading heat",
    decision: "What to charge for a contract that pays what a price ends above a level, and how fine a grid to use for the calculation.",
    equation: "\\frac{\\partial V}{\\partial\\tau} = \\frac{\\sigma^2}{2}\\,\\frac{\\partial^2V}{\\partial S^2}, \\qquad V(S,0) = \\max(S-K,\\,0)",
    assumptions: "The payoff is continuous (reasonable). No interest (doubtful over years). Moves grow with the square root of time (doubtful). Every move is a bell curve of the same size (false).",
    check: "The grid agrees with an average over a bell curve and with the exact 7.978846. Half the grid distance gives a quarter of the error.",
    matters: "The typical move. Today's price has a larger effect, but it can be looked up.",
    trust: "The square root of time for nearby maturities, and a grid with $\\lambda$ at one half or below.",
    doubt: "One typical move for every horizon. In the synthetic prices with a hidden pull, 60-day moves were a quarter smaller than daily ones suggest.",
  },
};
