import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A borrower has a constant hazard rate of 4% a year in prices, and 25% is recovered. What is the fair premium of a credit default swap?",
      options: [
        { text: "About 1% a year", why: "That insures the 25% that come back. The loss is the other 75%." },
        { text: "About 3% a year", correct: true, why: "$0.75 \\times 4\\% = 3\\%$. With quarterly premiums and the accrued part it is a tiny bit more." },
        { text: "It depends on whether the contract runs for one year or ten", why: "With a constant hazard rate the length does not matter. Both legs shrink together at every moment." },
      ],
    },
    {
      question: "Three-year protection costs 100 bp and five-year protection 140 bp. What is true for the hazard rate in years 4 and 5?",
      options: [
        { text: "It is higher than 140 bp divided by $1-R$", correct: true, why: "140 is an average over five years. The first three are cheaper, so the last two must be dearer than the average." },
        { text: "It is 140 bp divided by $1-R$", why: "That is the average hazard rate from today to year five, not the one of the last two years." },
        { text: "It is 40 bp divided by $1-R$", why: "40 bp is the difference of two averages. It is no premium of any period." },
      ],
    },
    {
      question: "You bought five-year protection at 140 bp. The next day the fair premium is 300 bp. What is your contract worth?",
      options: [
        { text: "160 bp times five years", why: "The premiums stop at a default, and later ones are worth less today. The five years are worth fewer than five." },
        { text: "160 bp times the risky annuity", correct: true, why: "You could sell new protection at 300 and keep 160 bp a year, until the end or the default. That stream is worth 160 bp times the risky annuity, here 4.11 years." },
        { text: "Nothing, since no default has happened", why: "You hold insurance that others now have to pay more for. That is worth money today." },
      ],
    },
    {
      question: "You change the assumed recovery rate from 40% to 60% and fit the hazard curve to the same quotes again. What happens?",
      options: [
        { text: "The model no longer fits the quotes", why: "It fits them all exactly. Each hazard rate goes up until the quote comes out again." },
        { text: "The hazard rates go up by about half", correct: true, why: "$0.6/0.4 = 1.5$. The quotes fix hazard rate times loss, and not each of them." },
        { text: "The hazard rates go down, because lenders lose less", why: "The quotes are the same. A smaller loss with the same premium means more defaults, not fewer." },
      ],
    },
    {
      question: "When is the rule “premium = hazard rate times loss given default” exactly right?",
      options: [
        { text: "When the hazard rate is small", why: "The size does not matter for the exact version. At 30% a year it is still right to within half a percent of the premium if the accrued part is paid." },
        { text: "When the hazard rate and the recovery rate are constant and the premium is paid all the time until the default", correct: true, why: "Then both legs contain the same integral, for any interest rates that do not depend on the default. Quarterly premiums change the result only by the interest on waiting." },
        { text: "When interest rates are zero, whatever the hazard rate does", why: "With a changing hazard rate the premium is an average of it. Zero interest alone does not make it constant." },
      ],
    },
  ],
  cards: [
    { id: "17.2/cds", front: "Who pays what in a credit default swap?", back: "The buyer pays a yearly premium until the end or until the borrower defaults. At a default the seller pays the loss, $1 - R$ times the notional, and the premium since the last payment date is still owed." },
    { id: "17.2/par", front: "What is the par spread?", back: "The premium at which both legs are worth the same: protection leg divided by risky annuity, $s = P/A$." },
    { id: "17.2/rule", front: "When is $s = (1-R)\\lambda$ exact, and how wrong is it otherwise?", back: "Exact for a **constant** hazard rate, a known $R$, default independent of interest rates, and a premium paid all the time. With quarterly premiums and the accrued part it is too low by about $r\\Delta/2$ of itself: 120 instead of 120.45 bp." },
    { id: "17.2/average", front: "What is the par spread if the hazard rate changes with time?", back: "$1-R$ times an **average** of the hazard rate. Each moment counts with discount factor times survival probability." },
    { id: "17.2/bootstrap", front: "How do you get a hazard curve from quotes for 1, 3, 5 and 7 years?", back: "One after the other. Keep the steps found so far and search the next one, so that the next contract has equal legs. A negative step means that the quotes do not fit together." },
    { id: "17.2/value", front: "What is an old contract worth to the buyer of protection?", back: "$(s_{\\text{now}} - s_{\\text{old}}) \\times A_{\\text{now}}$ per 1 of notional. $A$ is the risky annuity, and it is less than the number of years." },
    { id: "17.2/recovery", front: "Can quotes of one kind of default swap tell you the recovery rate?", back: "Hardly. For every recovery rate there are hazard rates that fit all quotes. The probability of default changes a lot with this assumption, and the fair premium of a similar contract hardly at all." },
  ],
  model: {
    title: "Credit default swap with a stepwise hazard rate",
    decision: "What to pay for protection over a period that nobody quotes, and what an old contract is worth.",
    equation: "s = \\frac{(1-R)\\int_0^T D\\lambda G\\,du}{\\sum_i \\Delta D(t_i)G(t_i) + \\int_0^T (u-u^-)D\\lambda G\\,du}",
    assumptions: "The hazard rate is constant between the quoted dates (doubtful). Default is independent of interest rates (reasonable for the premium). The recovery rate is known (false). The seller of protection cannot fail (false).",
    check: "The curve gives back all four quotes, and 400,000 simulated contracts agree with both legs.",
    matters: "The quotes themselves, and the recovery rate if the question is about probabilities. The interest rate matters little.",
    trust: "It for contracts that lie between the quoted ones, and for the value of old contracts on the same terms.",
    doubt: "Default probabilities that depend on an assumed recovery rate, and any protection from a seller who may fail together with the borrower.",
  },
};
