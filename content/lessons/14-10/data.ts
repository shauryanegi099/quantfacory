import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You buy a strip of options with $1/K^2$ of each, and hedge it. The forward falls from 25,000 to 21,000 in small steps. What happens to the weight with which you are paid for the next squared move?",
      options: [
        { text: "It is nearly gone, because the options at 25,000 have lost their gamma", why: "That happens to a *single* option. In the strip the puts near 21,000 have taken over." },
        { text: "It is the same as before", correct: true, why: "Other options now stand near the price and do the work. The numbers $1/K^2$ make their light equally bright." },
        { text: "It is larger, because a fall makes the market nervous", why: "The weight comes from the number of options, not from the mood. The *moves* may become larger, and you are paid for those." },
      ],
    },
    {
      question: "Which of these does the strip formula need?",
      options: [
        { text: "A price path without jumps", correct: true, why: "Itô's lemma for the logarithm is used on the path. After a jump about a third of the cubed log move is left over." },
        { text: "A constant volatility", why: "The volatility may be random. This is the strength of the formula." },
        { text: "The Heston model or another one for the volatility", why: "No model for $\\sigma_t$ appears anywhere in the proof." },
        { text: "That investors do not mind risk", why: "The average is taken under $\\mathbb Q$. Their fear is inside the prices, and so inside the result." },
      ],
    },
    {
      question: "The desk is short a variance swap and long the strip. The index falls by 10% between two trades. Who gains?",
      options: [
        { text: "Nobody, the strip pays exactly the squares", why: "Only without jumps. Here the strip brings $2(e^x - 1 - x)$ and the swap costs $x^2$." },
        { text: "The client, because the swap costs the desk more than the strip brings", correct: true, why: "The difference is about $x^3/3$, and $x$ is negative. For a fall of 10% it is 0.0004 before dividing by $T$." },
        { text: "The desk, because the strip contains many puts", why: "The puts gain, but together with the futures of the hedge they bring less than the square." },
      ],
    },
    {
      question: "A volatility index is computed from strikes that are far apart but reach very far. In which direction is it off?",
      options: [
        { text: "Too low, because there are few options in the sum", why: "Few options, but each stands for a wide stretch. What counts is how the straight pieces lie to the curve." },
        { text: "Too high, because straight pieces lie above a curve that bends upwards", correct: true, why: "By about $h^2/(6F^2T)$ in variance per year. The same happens to the frost bill at two and a half degrees." },
        { text: "It is not off, if the strikes reach far enough", why: "Reach repairs the ends. It does nothing between the strikes." },
      ],
    },
    {
      question: "A volatility index stands at 15.2 and comes from a perfect list of strikes, and there are no jumps. What do option prices say about the *average volatility* under $\\mathbb Q$?",
      options: [
        { text: "It is 15.2%", why: "15.2% is the root of the average *variance*. That is the average volatility only if the volatility is certain." },
        { text: "It is above 15.2%", why: "The other way round. A root bends downwards, so the average of roots is at most the root of the average." },
        { text: "It is at most 15.2%", correct: true, why: "In the market of this lesson it is 14.4%. The gap grows with the uncertainty about the volatility." },
      ],
    },
    {
      question: "Yesterday an index was 15.2 and today it is 14.6. What do you check before you call the market calmer?",
      options: [
        { text: "The range of strikes with a quote on both days", correct: true, why: "If the puts beyond 5% lose their quotes, the index falls by 0.6 and no price has moved." },
        { text: "Whether the root was taken with natural or decimal logarithms", why: "The sum of the index has no logarithm in it. And a rule like this would not change overnight." },
        { text: "Whether the average volatility fell too", why: "You cannot see it. Only prices are seen, and the strip is made of them." },
      ],
    },
  ],
  cards: [
    { id: "14.10/swap", front: "What does a variance swap pay?", back: "$N(\\text{RV} - K_{\\text{var}})$: an amount of money times realised less fixed variance. The strike is set so that it costs nothing on the first day." },
    { id: "14.10/identity", front: "Which identity turns squares into a hedge?", back: "$\\int_0^T\\sigma_t^2dt = 2\\int_0^T\\frac{dF_t}{F_t} - 2\\log\\frac{F_T}{F_0}$, on every path without jumps. Futures bring the first part, options the second." },
    { id: "14.10/weights", front: "Why does a strip hold $1/K^2$ of the option with strike $K$?", back: "The number of options is the bend of the payoff, and $-\\log x$ has the bend $1/x^2$. A high strike lights brighter and wider, so you need fewer." },
    { id: "14.10/jump", front: "What does a jump $x$ leave over between strip and swap?", back: "Strip less swap is $2(e^x - 1 - x) - x^2 \\approx x^3/3$. After a fall the strip brings less than the swap costs." },
    { id: "14.10/errors", front: "Two errors of a volatility index, and their directions?", back: "Strikes that end too early: too low. Gaps $h$ between strikes: too high, by about $h^2/(6F^2T)$ in variance per year." },
    { id: "14.10/root", front: "Is a volatility index the expected volatility?", back: "No. It is the root of an expected *variance*, under $\\mathbb Q$, for a fixed number of days. The expected volatility is lower unless the volatility is certain." },
  ],
  model: {
    title: "Variance from a strip of options",
    decision: "Which strike to quote for a variance swap, and whether an index may be compared from one day to the next.",
    equation: "\\begin{aligned}\\sigma^2 = \\frac2{TD}\\Bigl(&\\int_0^F\\frac{P(K)}{K^2}\\,dK \\\\ &+ \\int_F^\\infty\\frac{C(K)}{K^2}\\,dK\\Bigr)\\end{aligned}",
    assumptions: "A forward price that does not jump, European options at every strike, interest known in advance. The volatility may be random.",
    check: "Path by path: the sum of squares against futures less logarithm. Then the pile of options against the logarithmic curve.",
    matters: "How far the strikes reach. After that the gaps between them, most of all in the last days before expiry.",
    trust: "The strip as a price for squared moves, with a long and dense list of strikes.",
    doubt: "Any day with a jump, and any change of an index without the list of strikes behind it.",
  },
};
