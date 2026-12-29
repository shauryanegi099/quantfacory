import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A call with strike 100 dies if the share touches 90. More than half of the paths touch 90. Why does the call keep five sixths of its price?",
      options: [
        { text: "The market forgets to price the barrier in", why: "The price of 8.67 is the exact average payoff in the model. Nothing is forgotten." },
        { text: "Most paths that touch 90 end below 100, where the call pays nothing anyway", correct: true, why: "Only 16 of 100 paths touch 90 and end above 100, and they end at 112 on average, not far above the strike." },
        { text: "Paths that touch 90 come back to life when they rise again", why: "Dead is dead. The option that lives after a touch is the other one, the knock-in." },
      ],
    },
    {
      question: "A knock-out put costs 3.10 and the knock-in put with the same strike, barrier, dates and way of looking costs 1.40. Both can be exercised only at expiry. What does the ordinary put cost, if there is no arbitrage?",
      options: [
        { text: "4.50", correct: true, why: "On each path exactly one of the two pays what the ordinary put pays. So the prices add up, in every model." },
        { text: "It depends on the volatility", why: "Each of the three prices depends on it. Their relation does not." },
        { text: "3.10, because the knock-in is a separate bet", why: "Holding only the knock-out leaves you without payment on the paths that touch. The knock-in covers exactly these." },
      ],
    },
    {
      question: "The mirror trick for a share with a trend under $\\mathbb Q$ needs a weight. Where does it come from?",
      options: [
        { text: "From discounting, because the mirror path takes longer", why: "The mirror path has the same length, and the discounting is the same for both." },
        { text: "From the chance that a path touches the barrier twice", why: "The number of touches does not matter. The path is reflected at the first one, and that is all." },
        { text: "From taking the trend out, reflecting, and putting the trend back", correct: true, why: "Reflection is allowed only without a trend. The change of probabilities depends on the end point alone, and at the mirrored end point it differs by the factor $e^{2\\nu m/\\sigma^2}$." },
      ],
    },
    {
      question: "The contract looks at the share once a day at the close. You price it with the formula for a barrier that is watched all the time. What do you get for a knock-out call?",
      options: [
        { text: "A price that is too low", correct: true, why: "The formula kills paths that touch and come back between two closes. In the contract they live: 8.91 and not 8.67." },
        { text: "A price that is too high", why: "This is the error of the opposite case: simulating at closes only, for a contract that is watched all the time." },
        { text: "The same price, up to rounding, since a day is short", why: "The gap closes only like one over the root of the number of looks. With 252 looks it is still 0.25." },
      ],
    },
    {
      question: "The share stands at 100. You own a call with strike 100 that dies at 130. The volatility jumps from 20% to 25%, and the share does not move. What happens to your option?",
      options: [
        { text: "It gains, because options gain from volatility", why: "This holds for ordinary calls and puts. Here a large rise does not pay more. It pays nothing." },
        { text: "It loses about a third of its value", correct: true, why: "From 3.33 to 2.22. More volatility means more paths that touch 130, and these are the ones that would have paid most." },
        { text: "It does not change, because gains and losses cancel", why: "They cancel at a volatility near 9%, where the price is highest. At 20% the losses are larger by far." },
      ],
    },
  ],
  cards: [
    { id: "13.2/parity", front: "What is in-out parity, and what does it need?", back: "$V_{\\text{out}} + V_{\\text{in}} = V_{\\text{ordinary}}$. Same payoff, barrier and way of looking, exercise only at expiry, no payment at the touch. No model." },
    { id: "13.2/mirror", front: "Give the price of an option that dies at $H$, from prices without a barrier.", back: "$V(S) - (S/H)^{\\alpha}\\,V(H^2/S)$ with $\\alpha = 1 - 2(r-q)/\\sigma^2$. The payoff must be zero beyond $H$. Constant $r$, $q$, $\\sigma$, no jumps, watched all the time." },
    { id: "13.2/weight", front: "Why does a mirrored path need a weight when there is a trend?", back: "Up and down are not equally likely after the touch. Take the trend out with Girsanov's theorem, reflect, and put it back. What is left over is $e^{2\\nu m/\\sigma^2}$." },
    { id: "13.2/looks", front: "A barrier is looked at once a day. Is the knock-out dearer or cheaper than with a watch all the time, and by which rule?", back: "**Dearer**, since touches between two looks are missed. Move the barrier away from the share by $0.5826$ typical moves between two looks. An approximation for one volatility, many even looks, and a share that is not close to the barrier." },
    { id: "13.2/reverse", front: "What is special about a call that dies at a barrier **above** the share?", back: "It dies where it is worth most. So more volatility can make it cheaper, and near the barrier its delta is strongly negative." },
    { id: "13.2/static", front: "How do you hedge a call on a futures price that dies at $H \\le K$, with two trades?", back: "Buy the call, sell $K/H$ puts with strike $H^2/K$. At the touch both are worth the same, so you close them. One volatility and no jumps." },
    { id: "13.2/jump", front: "Which step of the mirror argument fails when the price can jump?", back: "The path need not stand **at** the barrier when it passes it. So the reflection has no place to start." },
  ],
  model: {
    title: "A call that dies at a barrier",
    decision: "The price at which to buy or sell the contract, given how often somebody looks at the share.",
    equation: "V_{\\text{out}} = e^{-rT}\\,\\mathbb E^{\\mathbb Q}\\bigl[\\max(S_T - K, 0)\\,\\mathbf 1\\{\\text{no look finds } S \\le H\\}\\bigr]",
    assumptions: "Looks at fixed times, no payment at the touch (reasonable, if the contract says so). No jumps (doubtful). One volatility at all levels of the share (false).",
    check: "The grid agrees with 60,000 simulated paths and approaches 8.6655, the price with a watch all the time. Out and in together give the ordinary call.",
    matters: "The distance of the barrier. Then the volatility, and for a barrier above the share its sign turns round. Then the number of looks.",
    trust: "In-out parity, which needs no model, and the size of the difference between daily looks and a watch all the time.",
    doubt: "Any price from a single volatility, and a hedge in shares close to a barrier where the option is worth a lot.",
  },
};
