import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "ink-in-a-river", title: "Ink in a river, seen from a bridge and from a boat", line: "From the bridge the ink drifts, spreads and fades. From a boat it only spreads, if you count the faded part." },
    { slug: "four-changes", title: "Four changes, and what is left", line: "Price curves change their coordinates one step at a time, until they lie on the solution of the heat equation." },
    { slug: "payoff-melts-back", title: "A payoff melts back through time", line: "The payoff stands at the back as a sharp tent. The surface grows towards you, and the tent melts." },
  ],
  terms: [
    { id: "variance-clock", term: "Variance clock", meaning: "Time counted as σ²τ, the variance of the log price that is still to come. Volatility and time enter an option price through it." },
    { id: "explicit-scheme", term: "Explicit scheme", meaning: "Solving an equation on a grid by computing every new value from the old ones alone. Simple, but it blows up if the time step is too long." },
  ],
  formulas: [
    { name: "From price to heat", tex: "u(y,\\tau) = e^{r\\tau}\\,V(S,\\,T-\\tau), \\qquad y = \\log S + (r - \\tfrac12\\sigma^2)\\tau", says: "τ is the time left. V solves the Black-Scholes equation exactly when u solves the heat equation." },
    { name: "Heat equation of an option", tex: "\\frac{\\partial u}{\\partial\\tau} = \\frac12\\sigma^2\\,\\frac{\\partial^2u}{\\partial y^2}, \\qquad u(y,0) = g(e^y)", says: "The payoff is the starting temperature. For constant rate and volatility." },
    { name: "Its solution, as a price", tex: "V = e^{-r\\tau}\\,\\mathbb E\\bigl[g\\bigl(S\\,e^{(r-\\sigma^2/2)\\tau + \\sigma\\sqrt\\tau Z}\\bigr)\\bigr]", says: "The same average as under Q in lesson 11.3. Z is standard normal." },
  ],
};
