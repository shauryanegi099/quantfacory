import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The model says that the volatility is constant. What does the vega of an option tell you?",
      options: [
        { text: "How much the option will gain when the volatility of the share changes, with the chance of that included", why: "No chances are included. The model has no view on whether or how the volatility changes." },
        { text: "The difference between the prices of two models with slightly different volatilities, per unit of volatility", correct: true, why: "That is the definition. It translates a change of the quote into money." },
        { text: "Nothing, because a constant cannot change", why: "Inside one model it cannot. But you can compare two models, and the market does so whenever its quote changes." },
      ],
    },
    {
      question: "Two options on the same share are priced with 20%. They have the same gamma. The first has 1 month left, the second has 6 months. How do their vegas compare?",
      options: [
        { text: "They are the same", why: "Then the time left would not matter. A higher volatility raises the rent of each day that is still to come." },
        { text: "The second has 6 times as much", correct: true, why: "$\\mathcal V = \\sigma\\tau S^2\\Gamma$. With the same gamma, vega is in proportion to the time left." },
        { text: "The second has $\\sqrt 6$ times as much", why: "That is right for two options at the strike, whose gammas differ. Here the gammas are equal." },
      ],
    },
    {
      question: "You hold a call and a put with the same strike and the same expiry. The volatility goes up by one point. What happens?",
      options: [
        { text: "The call gains and the put loses", why: "That is what a rise of the share does. A higher volatility makes large moves likelier on both sides." },
        { text: "Both gain the same amount", correct: true, why: "Call less put is a share less a fixed amount of money. No volatility is in it, so both have the same vega." },
        { text: "Both gain, and the one in the money gains more", why: "Strike and expiry are the same, so gamma and vega are the same too." },
      ],
    },
    {
      question: "A desk is short 1,000 one-year calls and brings its vega to zero with one-month calls. What has it done?",
      options: [
        { text: "Removed the volatility risk completely", why: "Only if both quotes move by the same number of points. And something new has come in." },
        { text: "Taken on a lot of gamma, and a daily rent for it", correct: true, why: "For the same vega, options with a twelfth of the time have twelve times the gamma." },
        { text: "Halved both gamma and vega", why: "The vega is zero, and the gamma has changed its sign and become eleven times as large." },
      ],
    },
    {
      question: "The interest rate rises, and the share price does not move. What happens to a European put?",
      options: [
        { text: "It becomes cheaper", correct: true, why: "The strike arrives at expiry, and money in the future is worth less at a higher rate. $\\rho = -\\tau Ke^{-r\\tau}N(-d_2)$." },
        { text: "It becomes dearer, because all options do", why: "That is true for a higher volatility. For the rate, calls and puts have different signs." },
        { text: "Nothing, because the rate is not in the payoff", why: "It is not in the payoff, but it is in the discount factor and in the drift under Q." },
      ],
    },
  ],
  cards: [
    { id: "12.3/vega", front: "How is vega related to gamma, and under which conditions?", back: "$\\mathcal V = \\sigma\\tau S^2\\Gamma$. European claim, Black-Scholes with constant $r$ and $\\sigma$, no dividends (or a constant dividend yield, with the gamma that contains it)." },
    { id: "12.3/why", front: "Why does the time left appear in vega?", back: "A higher $\\sigma$ raises the rent $\\frac12\\sigma^2S^2\\Gamma$ of each remaining day, and the discounted average of $S^2\\Gamma$ is the same for all of them." },
    { id: "12.3/strike", front: "How do gamma and vega at the strike depend on the time left?", back: "Gamma goes with $1/\\sqrt\\tau$, vega with $\\sqrt\\tau$. Per point, vega is about $0.004\\,S\\sqrt\\tau$." },
    { id: "12.3/rho", front: "What is rho, in terms of the copy?", back: "$\\rho = \\tau(S\\Delta - V)$: the time left times the loan. Positive for a call, negative for a put, with the share price held fixed." },
    { id: "12.3/odd", front: "What is odd about vega?", back: "It is a slope in a number that the model holds constant. It compares two models. It cannot say how likely a change is or what it should pay." },
    { id: "12.3/rows", front: "What does a total vega of zero assume?", back: "That the quotes of all strikes and expiries move by the same number of points." },
  ],
  model: {
    title: "Vega and rho of a European option",
    decision: "Which option to use for a vega hedge, and how large a change of the volatility to prepare for.",
    equation: "\\mathcal V = \\sigma\\,\\tau\\,S^2\\,\\Gamma , \\qquad \\rho = \\tau\\,(S\\Delta - V)",
    assumptions: "Options are quoted by their Black-Scholes volatility (reasonable). The volatility is constant (false). All quotes move together (doubtful). The share stands still while the volatility changes (doubtful).",
    check: "Slopes from two neighbouring models agree with the rules for calls, puts and a butterfly, and with the average of slopes along 400,000 paths. For an American put the rule fails, as it should.",
    matters: "The time left. Gamma, vega and rho move in different directions with it.",
    trust: "The translation from points into money, for one option and small changes.",
    doubt: "A sum of vegas over expiries, and the straight line far from the strike.",
  },
};
