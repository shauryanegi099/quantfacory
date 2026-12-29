import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "coffee-rule", title: "A rule for the next moment", line: "A cup of coffee knows only its speed of cooling. That is enough for the whole curve." },
    { slug: "heat-neighbours", title: "Every point follows its neighbours", line: "Heat spreads along a bar and turns into a bell curve without being told to." },
    { slug: "kink-melts", title: "The kink melts first", line: "Give an option more time and its payoff spreads like heat, from the corner outwards." },
  ],
  terms: [
    { id: "differential-equation", term: "Differential equation", meaning: "An equation for an unknown function that involves its rate of change. You are given the speed and look for the path." },
    { id: "pde", term: "Partial differential equation", meaning: "A differential equation for a function of several inputs, such as place and time." },
    { id: "euler-method", term: "Euler's method", meaning: "Solving a differential equation in small steps: take the speed now, keep it for a short time, move, and look again." },
    { id: "heat-equation", term: "Heat equation", meaning: "The rule that every point moves in proportion to the bend of the curve at that point. It describes heat in a bar and the value of an option over time." },
  ],
  formulas: [
    { name: "Pull towards a level", tex: "\\frac{dT}{dt} = -k(T-R) \\;\\Rightarrow\\; T(t) = R + (T_0-R)\\,e^{-kt}", says: "The gap to the level R shrinks by the same factor in every equal stretch of time." },
    { name: "Heat equation", tex: "\\frac{\\partial u}{\\partial t} = D\\,\\frac{\\partial^2u}{\\partial x^2}", says: "Bulges sink and hollows fill, at a speed proportional to the bend." },
    { name: "Its solution is an average", tex: "u(x,t) = \\mathbb E\\bigl[u_0(x+\\sqrt{2Dt}\\,Z)\\bigr]", says: "Average the starting values around x with a bell of width √(2Dt). For a continuous start that grows no faster than a straight line." },
    { name: "Largest safe step on a grid", tex: "\\lambda = D\\,\\frac{\\Delta t}{\\Delta x^2} \\le \\frac12", says: "For the explicit neighbour rule. Above one half, errors grow with every step." },
  ],
};
