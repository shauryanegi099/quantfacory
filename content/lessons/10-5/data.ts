import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "At a node an American put pays 12 if it is used now. The discounted Q-average of its value at the next two nodes is 11.6. What is it worth, and what should the owner do?",
      options: [
        { text: "11.6, and wait", why: "The owner is free to take the 12. The value is the larger of the two numbers." },
        { text: "12, and use it", correct: true, why: "Waiting is worth 0.4 less. If the owner waits all the same, the seller gains the difference." },
        { text: "23.6, both together", why: "The option can be used once. The owner gets one of the two, not both." },
      ],
    },
    {
      question: "The interest rate is 3%, and a share pays no dividend. You own an American call that is far in the money, and you want money now. What is best?",
      options: [
        { text: "Use the call and sell the share", why: "This gives $S - K$. The call is worth at least $S - Ke^{-r(T-t)}$, which is more." },
        { text: "Sell the call", correct: true, why: "Its price is at least $S - Ke^{-r(T-t)}$, and that is more than $S - K$ as long as time is left." },
        { text: "It makes no difference", why: "That would be so on the last day. Before it, using the call gives away the interest on the strike." },
      ],
    },
    {
      question: "The interest rate is zero, and the share pays no dividend. Is early use of an American put worth anything?",
      options: [
        { text: "No", correct: true, why: "Getting the strike early has no advantage without interest, and waiting keeps the protection against a rise. American and European put cost the same." },
        { text: "Yes, if the share has fallen far enough", why: "Far down the protection is worth very little, but there is no interest to gain. Waiting is never worse." },
        { text: "Yes, if the volatility is low", why: "Volatility only changes how much the protection is worth. With no interest nothing stands against it." },
      ],
    },
    {
      question: "Which of these is **not** a rule that the owner of an American put can follow?",
      options: [
        { text: "Use it when the share first falls below 85", why: "You see this at the moment it happens. It is a stopping time." },
        { text: "Use it at the lowest price of the year", correct: true, why: "On the day of the lowest price you do not know yet that it is the lowest. This needs the future." },
        { text: "Use it after six months, whatever the price is", why: "A fixed time is a stopping time, too. It is only not a very good one." },
      ],
    },
    {
      question: "The volatility of a share goes up, and everything else stays the same. What happens to the exercise boundary of an American put?",
      options: [
        { text: "It falls: the owner waits longer", correct: true, why: "More can still happen, so waiting is worth more. At 5% interest the line starts near 93 for a volatility of 10%, and near 81 for 20%." },
        { text: "It rises: the owner takes the money sooner", why: "More risk sounds like a reason to act. But the owner is protected against the bad side, so risk makes waiting more valuable." },
        { text: "It does not change, since the payoff is the same", why: "The payoff now is the same, but the value of waiting is not. The line is where the two meet." },
      ],
    },
    {
      question: "You put prices of American puts into the parity equation for European options. The interest rate is above zero, and there are no dividends. Which way is the forward that you get wrong?",
      options: [
        { text: "Too low, or at best right", correct: true, why: "The American put costs at least as much as the European one. So $C - P$ comes out too small or just right, and with it the forward." },
        { text: "Too high, or at best right", why: "A put that is too dear makes $C - P$ smaller, not larger." },
        { text: "It is right, because the call has no early use", why: "The call causes no error. The put does, whenever its early use is worth something." },
      ],
    },
  ],
  cards: [
    { id: "10.5/recursion", front: "How do you price an American option on a tree?", back: "Start with the payoff on the last day and go back: $V_k = \\max\\bigl(g(S_k),\\ e^{-r\\Delta t}\\,\\mathbb E^{\\mathbb Q}[V_{k+1} \\mid \\mathcal F_k]\\bigr)$. The larger of using it now and waiting." },
    { id: "10.5/stopping", front: "What is the price of an American option in terms of stopping times?", back: "$\\max_\\tau \\mathbb E^{\\mathbb Q}[e^{-r\\tau\\Delta t}g(S_\\tau)]$ over all stopping times up to the last step. The first step at which the value equals the payoff is a best one." },
    { id: "10.5/call", front: "When is an American call not worth using early, and why?", back: "If the share pays no dividend and $r \\ge 0$. Then $C \\ge S - Ke^{-r(T-t)} \\ge S - K$, so selling the call brings at least as much as using it. This needs no arbitrage, but no model for the share." },
    { id: "10.5/put", front: "Why can it be right to use a put early?", back: "You get the strike sooner, and it earns interest. Deep in the money the protection that you give up is worth less than that. With $r = 0$ and no dividends it is never better than waiting." },
    { id: "10.5/boundary", front: "What is the exercise boundary of an American put, and how does it move?", back: "The highest share price at which using it now is best. Without dividends, and with constant $r > 0$ and $\\sigma$, it rises towards the strike as time runs out. Higher interest lifts it, higher volatility lowers it." },
    { id: "10.5/parity", front: "What is left of put-call parity for American options without dividends and with $r \\ge 0$?", back: "$S - K \\le C - P \\le S - Ke^{-rT}$. The equation fails because the American put can cost more than the European one." },
  ],
  model: {
    title: "An American put on a binomial tree",
    decision: "What to pay for the right to sell on any day, and on which day to use it.",
    equation: "V_k = \\max\\bigl(g(S_k),\\ e^{-r\\Delta t}(q\\,V_{\\text{up}} + (1-q)V_{\\text{down}})\\bigr)",
    assumptions: "Constant rate (reasonable). Constant, known volatility and no dividend (doubtful). Free trading and short sales (false).",
    check: "On three steps it equals the best of all 64 rules. With 1,000 steps it gives the known 6.0904 and 4.4867 to within 0.001.",
    matters: "The volatility for the price: two points move it by 0.81. The interest rate for the value of early use: 0 at 0%, about 1.06 at 10%.",
    trust: "The rule for calls without dividends, and the shape of the boundary for puts.",
    doubt: "The price beyond the precision of the volatility, and any use around a dividend.",
  },
};
