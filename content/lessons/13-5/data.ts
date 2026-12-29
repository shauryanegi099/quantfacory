import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What does the owner of an American put lose by waiting, at a price where the put should be used?",
      options: [
        { text: "The time value of the option", why: "Below the line there is none left. The value is the payoff." },
        { text: "The interest on the strike, less the dividends of the share", correct: true, why: "This is $rK - qS$ a year. Whoever acts gets the strike and gives the share away." },
        { text: "The fall of the share that may still come", why: "After acting, a further fall brings nothing more. But under $\\mathbb Q$ falls and rises are already balanced in the average." },
      ],
    },
    {
      question: "The interest rate is 4%, the share pays dividends of 5% a year, and a put has the strike 100. Two minutes before the end the share stands at 90. The put can be used at any time. What do you do?",
      options: [
        { text: "Wait for the end", correct: true, why: "The line ends at $0.04 \\times 100/0.05 = 80$. At 90 the share pays 4.5 a year and the strike would earn only 4." },
        { text: "Use it at once, since it is in the money", why: "This is right only if the interest on the strike is larger than the dividends. Here it is smaller." },
        { text: "It cannot be decided without the volatility", why: "In the last minutes the volatility plays no part. Only interest and dividends count." },
      ],
    },
    {
      question: "Three conditions describe an American option: $V \\ge g$, $-\\mathcal LV \\ge 0$, and the product is zero. Where in them is the exercise line?",
      options: [
        { text: "It has to be known before one can write them down", why: "None of the three mentions it. That is their advantage on a computer." },
        { text: "It is the place where $V = 0$", why: "The value of the put is positive everywhere. At the line it equals the payoff." },
        { text: "It is where the first quantity stops being zero and the second one starts", correct: true, why: "Below the line $V - g = 0$ and waiting costs something. Above it waiting is fair and $V > g$." },
      ],
    },
    {
      question: "A share pays a dividend of 0.80 tomorrow and nothing else before expiry. The interest on the strike until expiry is 1.10. You own an American call deep in the money. What do you do tonight?",
      options: [
        { text: "Keep it", correct: true, why: "The dividend is smaller than the interest that you save by paying the strike later. This holds at every share price." },
        { text: "Use it, because the holder of a call does not get the dividend", why: "This is the reason to think about it. But using the call means paying the strike now, and that costs more here." },
        { text: "Use it if the share is far enough above the strike", why: "That would be the rule if the dividend were larger than the interest. Here no price is far enough." },
      ],
    },
    {
      question: "The volatility goes from 20% to 40%. What happens to the one-year put of this lesson?",
      options: [
        { text: "The premium for acting early doubles", why: "It stays at about 0.52. The price of the whole option goes up, but not this part of it." },
        { text: "Nothing changes, because $rK - qS$ does not contain the volatility", why: "The cost of waiting does not. But what waiting can bring does." },
        { text: "The line falls a long way, and the premium stays nearly the same", correct: true, why: "From 81 to 58.5. A wild share offers more to an owner who waits, so the owner asks for a lower price." },
      ],
    },
  ],
  cards: [
    { id: "13.5/three", front: "Which three conditions describe an American option with payoff $g$?", back: "$V \\ge g$, $-\\mathcal LV \\ge 0$, and $(V-g)\\,\\mathcal LV = 0$, with $V = g$ at the end. $\\mathcal L$ is the pricing operator." },
    { id: "13.5/cost", front: "What does waiting cost the owner of a put who should act?", back: "$rK - qS$ per year: the interest on the strike, less the dividends of the share." },
    { id: "13.5/end", front: "Where does the exercise line end, just before expiry?", back: "Put: $\\min(K, rK/q)$. Call: $\\max(K, rK/q)$. For $r > 0$ and a steady dividend yield $q > 0$." },
    { id: "13.5/corner", front: "Why is there no corner in the value at the exercise line?", back: "With one, waiting for a short time $u$ would bring something of size $\\sqrt u$ and cost only something of size $u$. So acting there would not be best." },
    { id: "13.5/premium", front: "What is the early exercise premium of a put?", back: "The discounted average, under $\\mathbb Q$, of interest on the strike less dividends, for the time that the share spends below the line." },
    { id: "13.5/call", front: "When is an American call on a share used early?", back: "For $r \\ge 0$ only in the last moment before a dividend, and only if the dividend is larger than the interest on the strike until the next dividend or the end." },
    { id: "13.5/dates", front: "What do dividends on fixed days do to the line of a put?", back: "It disappears before each payment, as soon as the interest until then is less than the dividend, and comes back right after it." },
  ],
  model: {
    title: "The American put with dividends",
    decision: "What the option costs, and at which share price its owner should use it.",
    equation: "\\min\\bigl(V - g,\\ -\\mathcal LV\\bigr) = 0, \\qquad V(S,T) = g(S)",
    assumptions: "Dividends flow evenly (false, they come on a few days). Constant rate and volatility (doubtful). The owner may act at any moment (reasonable).",
    check: "The price misses the reference 6.0904 by 0.0008. Waiting costs 5.000 a year below the line and 0.00 to 0.01 above it. European price plus lost interest give 6.090 ± 0.012.",
    matters: "For the premium: the interest rate, the time and the dividends. For the line: the volatility as well.",
    trust: "It for the price, and for the sign of the cost of waiting.",
    doubt: "Its line on a given day when dividends come on fixed dates. In the weeks before a payment there is none.",
  },
};
