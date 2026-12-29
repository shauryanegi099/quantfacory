import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You bought a call at 20% and hedge all the time with the delta at 20%. The share moves with 24% at each moment and never jumps. There are no fees. What is certain?",
      options: [
        { text: "You gain, but the amount depends on the path", correct: true, why: "$\\sigma_t^2 - \\sigma_i^2$ is positive at each moment, and so is the weight. How large the weight is depends on where the share goes." },
        { text: "You gain four points times vega", why: "That is about the average. A share that runs away from the strike brings much less." },
        { text: "Nothing, because the share can fall", why: "The direction is hedged away. No term with $dS$ is left in the formula." },
      ],
    },
    {
      question: "Two shares have the same realised volatility over the year. Two buyers paid the same price for the same option. Why can their hedged results differ?",
      options: [
        { text: "Because one of them hedged badly", why: "They may both have done it perfectly. The formula itself allows different results." },
        { text: "Because each squared move counts with $S^2\\Gamma$ of its moment", correct: true, why: "The gamma depends on the distance to the strike and on the time left, and these differ." },
        { text: "Because one of the shares rose and the other fell", why: "The direction as such does not count. Only where the share was when it moved." },
      ],
    },
    {
      question: "You know that a share will move with a constant 25%, and you buy an option at 20%. Which delta gives a result that is known today?",
      options: [
        { text: "The delta at 20%, the volatility of the price", why: "Then the account only grows, but where it ends depends on the path." },
        { text: "The delta at 25%, the volatility that comes", correct: true, why: "Then you hold the exact copy of an option that is worth $V(25\\%)$, and you paid $V(20\\%)$." },
        { text: "The average of both", why: "The integral disappears only if the volatility in the delta is the real one." },
      ],
    },
    {
      question: "The quoted volatility of your hedged option goes up by one point, and the share does not move. You keep the option until expiry and go on hedging with the volatility you paid. What does the rise add to your final result?",
      options: [
        { text: "The vega for one point", why: "That is today's gain in the books. The final account does not contain any quote from the way." },
        { text: "Nothing", correct: true, why: "At expiry the value is the payoff. In the formula only the volatility paid and the real moves appear." },
        { text: "It lowers it, because the option is now dearer", why: "You already own it. What others would pay now has no effect on your payoff or on your trades." },
      ],
    },
    {
      question: "The share jumps down by 20% in one moment. You own a hedged call at the strike. How do you find the gain of that moment?",
      options: [
        { text: "Price the option again and take off what the short shares do", correct: true, why: "$V(S+J) - V(S) - \\Delta J$. For our call that is 4.15." },
        { text: "Half of gamma times the squared move", why: "That gives 3.75. For a move of this size the bend changes on the way." },
        { text: "It is a loss, because a call loses when the share falls", why: "The short shares gain more than the call loses. A curve that bends upwards lies above its tangent." },
      ],
    },
  ],
  cards: [
    { id: "12.6/formula", front: "What does the owner of an option earn who paid $\\sigma_i$ and hedges with $\\sigma_i$ at every moment?", back: "$\\int_0^T e^{r(T-t)}\\,\\frac12S_t^2\\Gamma_i\\,(\\sigma_t^2 - \\sigma_i^2)\\,dt$ at expiry. No jumps, fees or dividends, constant rate. Exact on each path." },
    { id: "12.6/real", front: "And if you know the constant real volatility and hedge with it?", back: "$V(\\sigma_{\\text{real}}) - V(\\sigma_i)$ in money of today, on each path. On the way the marked value is rough." },
    { id: "12.6/average", front: "What is the rule of thumb for the average result of a hedged option?", back: "$\\mathcal V\\,(\\sigma_{\\text{real}} - \\sigma_i)$. For a small gap, a constant real volatility and a share that grows with the rate $r$, and only on average." },
    { id: "12.6/measure", front: "Why is the result of a hedged option no clean measure of realised minus implied variance?", back: "Each day counts with $\\frac12S^2\\Gamma$. This weight moves with the share price and the time left. With 20% paid and 20% realised the result can have either sign." },
    { id: "12.6/quote", front: "Does a change of the quoted volatility on the way matter for the final result?", back: "Not if you keep the option to expiry and do not change the volatility in your delta. It moves only the value in the books." },
    { id: "12.6/jump", front: "What does a hedged owner gain when the price jumps by $J$?", back: "$V(S+J) - V(S) - \\Delta J$, never negative for a call or a put. The half square is only right for small moves." },
    { id: "12.6/log", front: "Which payoff has the same cash gamma at each price and time?", back: "$-c\\log S_T$. Its hedged owner earns $\\frac c2\\int(\\sigma_t^2 - \\sigma_i^2)\\,dt$ (without interest)." },
  ],
  model: {
    title: "The life of a hedged option",
    decision: "Whether to buy (or sell) an option at its quoted volatility, and which volatility to use for the delta.",
    equation: "\\Pi_T = \\int_0^T e^{r(T-t)}\\,\\tfrac12S_t^2\\Gamma_i\\,(\\sigma_t^2 - \\sigma_i^2)\\,dt",
    assumptions: "Held until expiry (reasonable). Free trading at every moment (doubtful). No jumps (doubtful). One volatility for the whole year, for the average only (false).",
    check: "The account of a daily hedge and the weighted squares agree path by path, with a correlation above 0.99. The average is the difference of the two prices for three different deltas.",
    matters: "The gap between real and paid volatility for the average. Where the share is, and when it moves, for everything else.",
    trust: "The formula as an explanation of a result.",
    doubt: "The result as a measurement of the gap, and the formula on days with jumps.",
  },
};
