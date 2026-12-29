import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A swap is worth zero today, and its value in every later year is zero on average. The other side may fail. What is the CVA?",
      options: [
        { text: "Zero, because the losses and gains cancel", why: "They do not cancel. If you owe the failed partner money, you still pay. You lose in one half of the futures and gain in none." },
        { text: "Positive", correct: true, why: "$\\mathbb E[\\max(V,0)]$ is positive as soon as $V$ can be positive, even if $\\mathbb E[V] = 0$." },
        { text: "Negative for one side and positive for the other", why: "Each side has a CVA for the failure of the other one. Both are positive or zero." },
      ],
    },
    {
      question: "Why is the expected exposure of a ten-year swap small in year 9, although rates may have moved far by then?",
      options: [
        { text: "Few payments are left, so little depends on the rates", correct: true, why: "The value is a sum over the payments that are left. After the last one it is zero." },
        { text: "By then it is known whether the other side has failed", why: "The exposure is about what is owed. It says nothing about who fails." },
        { text: "Rates return to their mean", why: "The pull to the mean slows the spreading down, but the hump is there without it as well." },
      ],
    },
    {
      question: "You have two trades with the same partner, worth +5 and −3 to you, and a valid netting agreement. The partner fails. How much is your exposure?",
      options: [
        { text: "5", why: "That holds without netting: you would pay 3 in full and queue for your 5." },
        { text: "8", why: "The −3 is money that *you* owe. It does not add to what is owed to you." },
        { text: "2", correct: true, why: "Netting makes one amount of the two: $5 - 3 = 2$." },
      ],
    },
    {
      question: "Collateral covers the full value, but it is ten trading days old. You bring the delay down to five days. What happens to the expected exposure, roughly?",
      options: [
        { text: "It halves", why: "That would hold if the value moved in a straight line. Random moves grow with the square root of time." },
        { text: "It falls by about 30%", correct: true, why: "It is proportional to $\\sqrt\\delta$, and $\\sqrt{1/2} = 0.71$. This holds if the value moves like a normal number without drift." },
        { text: "It goes to zero", why: "What the value does within five days is still open." },
      ],
    },
    {
      question: "Bank A sells you insurance on the bonds of bank B, which is in the same country and holds the same kind of loans. What does the independence assumption do to the CVA of this contract?",
      options: [
        { text: "It makes it too small", correct: true, why: "The insurance is worth most when B is in trouble, and then A probably is too. That is wrong-way risk." },
        { text: "It makes it too large", why: "That would be right-way risk: the seller would have to be in good health when B is not." },
        { text: "Nothing, because both hazard rates are known", why: "Each hazard rate says how often one bank fails. It does not say *when* compared with the other one." },
      ],
    },
  ],
  cards: [
    { id: "17.5/exposure", front: "What is the credit exposure of a contract with value $V(t)$ to you?", back: "$\\max(V(t), 0)$. If the other side fails and owes you, you lose a part. If you owe, you still pay. Its average can be positive although the average of $V$ is zero." },
    { id: "17.5/hump", front: "Why does the expected exposure of a swap have a hump?", back: "The uncertainty about rates grows with time, and the number of payments left shrinks. In the ten-year example the highest point is around year 3." },
    { id: "17.5/cva", front: "Write CVA as a sum over dates. What does it assume?", back: "$(1-R)\\sum_i \\mathbb E^{\\mathbb Q}[D(t_i)\\max(V(t_i),0)]\\,(G(t_{i-1}) - G(t_i))$. Default is independent of the exposure and of the discount factor, $R$ is known, and a failure counts at the end of its period." },
    { id: "17.5/quick", front: "How do you estimate a CVA in your head?", back: "Spread × risky annuity × average exposure. In the example $1.2\\% \\times 7.8 \\times 1.95 = 0.18$ on a notional of 100. Use the exposure and never the notional." },
    { id: "17.5/netting", front: "Why does netting never raise the exposure?", back: "$\\max(a+b,0) \\le \\max(a,0) + \\max(b,0)$ in every future. So the CVA of all trades together is at most the sum of the single ones." },
    { id: "17.5/wrong", front: "What is wrong-way risk, and why does the usual CVA formula miss it?", back: "The other side fails more often when it owes you much. The formula multiplies two averages, which is right only for independence. With the link that we invented for the example, the CVA is 2.4 times as large with the same number of failures." },
  ],
  model: {
    title: "CVA as a sum over dates",
    decision: "What to charge a partner who gives no collateral, and with whom to trade.",
    equation: "\\mathrm{CVA} = (1-R)\\sum_i \\mathbb E^{\\mathbb Q}\\bigl[D(t_i)\\max(V(t_i),0)\\bigr]\\,\\bigl(G(t_{i-1}) - G(t_i)\\bigr)",
    assumptions: "Default is independent of rates (doubtful). Recovery is known (doubtful). The short rate follows the Vasicek model with known numbers (doubtful). You cannot fail yourself (false).",
    check: "Simulated bonds and swaps return today's prices. Failures drawn one at a time give the same loss as the sum.",
    matters: "The hazard rate, the volatility of rates, the pull to the mean, and any link between default and exposure.",
    trust: "The shape of the exposure, the gain from netting and collateral, and the size of the CVA within a factor of about two.",
    doubt: "The number for any partner who gets into trouble for the same reason for which the contract gains value.",
  },
};
