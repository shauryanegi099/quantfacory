import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Why does the logarithm of the share price help?",
      options: [
        { text: "It makes the option price smaller, so errors matter less", why: "The logarithm changes the axis and not the price of the option." },
        { text: "It turns coefficients that depend on S into constants", correct: true, why: "$S^2V_{SS}$ becomes $b_{xx} - b_x$. In percentages, the share is equally volatile at every price." },
        { text: "It removes the drift", why: "It even adds a piece to the drift, $-\\frac12\\sigma^2$. The drift goes away only with the last change." },
      ],
    },
    {
      question: "You solved the heat equation for the payoff and need the price at $S = 100$, one year before expiry, with $r = 5\\%$ and $\\sigma = 20\\%$. Where do you read $u$, and what do you do then?",
      options: [
        { text: "At $\\log 100$, then multiply by $e^{-0.05}$", why: "The drift is missing. The coordinate has moved by $0.03$ in one year." },
        { text: "At $\\log 100 + 0.03$, then multiply by $e^{-0.05}$", correct: true, why: "$r - \\frac12\\sigma^2 = 0.03$. The point is 4.6352, and the discount factor undoes the third change." },
        { text: "At $\\log 100 + 0.05$, and that is the price", why: "The log price drifts at $r - \\frac12\\sigma^2$, and the interest still has to be undone." },
      ],
    },
    {
      question: "The bank pays nothing. Share A has 20% volatility, share B has 40%. Both stand at 100. Which butterfly on B costs the same as a one-year butterfly on A?",
      options: [
        { text: "One with 6 months left", why: "Then $\\sigma^2\\tau$ would be 0.08 and not 0.04. Variance grows with the square of the volatility." },
        { text: "One with 3 months left", correct: true, why: "$0.4^2 \\times 0.25 = 0.2^2 \\times 1$. The same amount of heat has spread." },
        { text: "None, because the shares behave differently", why: "In this model a share has only one property that matters at a rate of zero: $\\sigma^2\\tau$." },
      ],
    },
    {
      question: "An explicit scheme works with 200 time steps. You halve the distance between the grid points and keep the 200 steps. What happens?",
      options: [
        { text: "The error falls to a quarter", why: "It would, if you also took four times as many time steps." },
        { text: "The result is a little less exact", why: "It is not a small matter. Above 1/2, every step makes the errors larger than before." },
        { text: "The numbers blow up", correct: true, why: "$\\lambda = D\\,\\Delta\\tau/\\Delta y^2$ goes from 0.25 to 1, and the scheme is stable only up to 1/2." },
      ],
    },
    {
      question: "A payoff has a cliff at 100. What does the price look like shortly before expiry?",
      options: [
        { text: "It has a smooth, steep slope", correct: true, why: "The price is an average with a narrow bell. An average over a cliff has no cliff, however narrow the bell is." },
        { text: "It has a cliff that is a little lower", why: "This cannot be. Close to 100 the share may still end on either side, so the price lies in between." },
        { text: "It is flat", why: "It becomes flat if much variance is still to come. Shortly before expiry little is left." },
      ],
    },
    {
      question: "For which of these does the way to the heat equation fail?",
      options: [
        { text: "A claim that pays the square root of the share price", why: "Any payoff that does not grow too fast is fine. It is only the starting temperature." },
        { text: "A volatility that depends on the share price", correct: true, why: "Then $\\frac12\\sigma(S)^2$ does not become a constant when you take logarithms. The equation has to be solved as it stands." },
        { text: "A bank rate of zero", why: "This makes it easier. The third change does nothing, and the drift is $-\\frac12\\sigma^2$." },
      ],
    },
  ],
  cards: [
    { id: "11.4/four", front: "Name the four changes that turn the Black-Scholes equation into the heat equation.", back: "1. Count the time left. 2. Take the logarithm of the price. 3. Multiply by $e^{r\\tau}$. 4. Move with the drift $r - \\frac12\\sigma^2$." },
    { id: "11.4/map", front: "How do you get the price back from the temperature $u$?", back: "$V = e^{-r\\tau}\\,u(y,\\tau)$ with $y = \\log S + (r - \\frac12\\sigma^2)\\tau$." },
    { id: "11.4/start", front: "What is the starting temperature, and what is the diffusivity?", back: "$u(y,0) = g(e^y)$, the payoff. $D = \\frac12\\sigma^2$." },
    { id: "11.4/clock", front: "How do volatility and time enter an option price?", back: "Through $\\sigma^2\\tau$, apart from the interest. Twice the volatility needs a quarter of the time." },
    { id: "11.4/stable", front: "When is the explicit scheme for the heat equation stable?", back: "If $\\lambda = D\\,\\Delta\\tau/\\Delta y^2 \\le \\frac12$. Half the grid distance needs four times as many steps." },
    { id: "11.4/smooth", front: "What does the heat equation do to corners and cliffs in a payoff?", back: "It removes them at once. Just before expiry the price is smooth, but steep." },
    { id: "11.4/fails", front: "When can the equation not be turned into the heat equation this way?", back: "If the volatility depends on the price, or if there are jumps. With early exercise the changes still work, but the average with a bell does not." },
  ],
  model: {
    title: "Black-Scholes prices from the heat equation",
    decision: "What any payoff costs, at every share price at once, with one run on a grid.",
    equation: "V = e^{-r\\tau}\\,u\\bigl(\\log S + (r - \\tfrac12\\sigma^2)\\tau,\\;\\tau\\bigr), \\qquad u_\\tau = \\tfrac12\\sigma^2\\,u_{yy}",
    assumptions: "The Black-Scholes model holds (doubtful). Constant volatility (false, and without it the change of variables does not work). The payoff grows at most like a power of the price (reasonable). The edge of the grid is far enough away (reasonable at 7 spreads).",
    check: "The grid gives 10.4494 and 5.5723 against 10.4506 and 5.5735. A claim on the share itself costs 100. For a smooth claim, half the grid distance leaves a quarter of the error.",
    matters: "The variance σ²τ. In the computation, the ratio λ, which must not be above 1/2.",
    trust: "It for European claims of any shape, and as a test for other solvers.",
    doubt: "It for a volatility that changes with the price, for early exercise, and near expiry if the share can jump.",
  },
};
