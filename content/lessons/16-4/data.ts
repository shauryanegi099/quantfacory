import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "For which swap does $S = (1 - D_n)/A$ hold, with $D$ from overnight swaps?",
      options: [
        { text: "For every swap, because the floating side always returns to its face value", why: "It returns to its face value only if the floating rate is what lending at the discounting rate earns. A term rate pays something extra." },
        { text: "For a swap on the same overnight rate", correct: true, why: "Then the forward rates belong to the discount factors, and the sum collapses to $1 - D_n$." },
        { text: "For no swap, since two curves are always needed", why: "If the floating rate and the discounting rate are the same, one curve is right." },
      ],
    },
    {
      question: "A swap on a three-month bank rate has full cash margin, and the cash earns the overnight rate. Which curve discounts its payments?",
      options: [
        { text: "The curve of the three-month rate, because the swap pays that rate", why: "That curve gives the size of the payments. What a payment pays does not decide what later money is worth." },
        { text: "An average of the two curves", why: "Each curve has one job. An average would do neither of them." },
        { text: "The overnight curve", correct: true, why: "Whoever holds the contract owes the interest on the margin. So the value must grow at the overnight rate on average under $Q$." },
      ],
    },
    {
      question: "A single curve gives back every quoted swap on the term rate. What do you know about its value for an old swap?",
      options: [
        { text: "It can be wrong, and more so the further the old fixed rate lies from today's", correct: true, why: "The error is $N(K_n - K)(A^* - A)$. It is zero only at today's fair rate." },
        { text: "It is right, since an old swap uses the same curve", why: "The same curve, but two mistakes that cancel only for a new swap." },
        { text: "It is wrong by the same amount for all swaps", why: "That happens in the other case, when the overnight curve is used for both jobs." },
      ],
    },
    {
      question: "The term rate lies 0.5 points above the overnight forward rate in every year, and $A = 3$. By how much is the short cut $1 - D_n$ wrong for the floating side, on 100 million?",
      options: [
        { text: "0.5 million", why: "This counts the extra for one year. It is paid in every year." },
        { text: "1.5 million", correct: true, why: "$0.005 \\times 3 \\times 100 = 1.5$ million, the discounted sum of the extra." },
        { text: "Nothing, if the overnight curve is correct", why: "A correct discounting curve does not know the extra of another rate." },
      ],
    },
    {
      question: "For a year, a hedge of term swaps with overnight swaps has removed 99% of the variance. What may you conclude?",
      options: [
        { text: "The hedge removes nearly all risk", why: "It removed nearly all risk of that year. If the basis was quiet, the sample holds no information about the risk that is left." },
        { text: "The hedge ratio was estimated badly", why: "In the lesson the ratio was estimated well, with a small error. The problem is the year and not the estimate." },
        { text: "The basis hardly moved in that year", correct: true, why: "What is left after the hedge is the movement of the basis. Ask how it behaves in a crisis before trusting the number." },
      ],
    },
  ],
  cards: [
    { id: "16.4/jobs", front: "What are the two jobs of a curve when a swap is valued?", back: "Forecasting: how large is each floating payment? Discounting: what is a payment worth today? The two may need two curves." },
    { id: "16.4/value", front: "Value of a swap to the payer of the fixed rate, with two curves?", back: "$V = N\\sum_i \\tau_i (L_i - K) D_i$. $L_i$ is the forward term rate, $D_i$ the discount factor of the margin rate." },
    { id: "16.4/identity", front: "When does the par rate equal $(1 - D_n)/A$?", back: "In the single-curve case: the floating rate has the forward rates of the discounting curve. Otherwise add $\\frac1A\\sum_i \\tau_i (L_i - F_i) D_i$." },
    { id: "16.4/margin", front: "Why are swaps with daily cash margin discounted with the overnight curve?", back: "The holder has spent nothing, because the other side posts the value in cash, and owes the overnight rate on it. So the value grows at that rate on average under $Q$." },
    { id: "16.4/order", front: "In which order are the two curves built?", back: "First the discount factors, from overnight swaps. Then one forward rate after the other from the quoted swaps on the term rate." },
    { id: "16.4/quotes", front: "A curve gives back all quoted swaps. Why is that not enough?", back: "New swaps are worth zero on many curves. An old swap, a swap that starts later or the hedge can still be wrong." },
  ],
  model: {
    title: "Swaps with two curves",
    decision: "At which fixed rate to sign a swap on a term rate, and what an old one is worth.",
    equation: "V = N\\sum_i \\tau_i\\,(L_i - K)\\,D_i",
    assumptions: "Full daily margin in cash that earns the overnight rate (reasonable, read the contract). Nobody fails to pay (doubtful). A quote for every payment date (false).",
    check: "Both sets of quotes come back exactly. With a basis of zero the floating side is $1 - D_n$.",
    matters: "The basis between the two rates, then the distance between the old fixed rate and today's.",
    trust: "The split into the size of a payment and its value today.",
    doubt: "A hedge of one rate with the other that was tested in a calm year only.",
  },
};
