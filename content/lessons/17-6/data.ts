import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A client owes your bank 5 on a swap without margin. The hedge is margined. Where do the 5 come from that the dealer wants?",
      options: [
        { text: "From the client, who has just lost them", why: "The client owes them but does not pay them yet. That is what 'without margin' means." },
        { text: "The bank borrows them", correct: true, why: "It earns the overnight rate on the deposit and pays its own rate for the loan. The difference is the funding cost." },
        { text: "From nobody, because the two swaps cancel", why: "The values cancel, but the payments do not: one side pays today and the other one later." },
      ],
    },
    {
      question: "You value a contract by discounting at your own borrowing rate, and then you subtract the FVA. What have you done?",
      options: [
        { text: "Counted the funding cost twice", correct: true, why: "The higher discount rate already contains the whole extra interest. The proposition shows that both ways give the same number." },
        { text: "The correct thing, because these are different costs", why: "They are the same interest, once inside the discount factor and once as a sum." },
        { text: "Counted the danger that the client fails twice", why: "That is the CVA, which appears in neither of the two steps." },
      ],
    },
    {
      question: "Why does initial margin have a cost but no benefit side?",
      options: [
        { text: "Because it is always small", why: "In the lesson it costs almost as much as the CVA of the swap." },
        { text: "Because it earns no interest", why: "It may earn the overnight rate. The cost is the difference from the bank's own rate." },
        { text: "Because the side that receives it may not use the money", correct: true, why: "It is locked away for the day of a failure. Variation margin can be used, and so it can also save interest." },
      ],
    },
    {
      question: "In the example the owners break even at 98.50 and all claimants together at 100. Where are the 1.50 at the price 98.50?",
      options: [
        { text: "With the old creditors", correct: true, why: "In a failure the 102 arrive all the same, and the new lenders get only 40% of their claim. The rest is for the old creditors." },
        { text: "With the new lenders, who get 3.55%", why: "Their rate is fair. The extra interest just pays for the chance of losing 60%." },
        { text: "Lost, like any other cost", why: "Nothing is destroyed here. The sum over all claimants is $102/1.02 - 98.50 = 1.50$." },
      ],
    },
    {
      question: "What do Hull and White say about the FVA?",
      options: [
        { text: "Every bank should discount at its average borrowing rate", why: "This is the practice that they argue against: the rate should belong to the risk of the project." },
        { text: "It does not belong in the price, except for a part of the spread that has nothing to do with default", correct: true, why: "This is the conclusion of their paper of 2014. For the default part, the cost and the benefit of failing cancel for the bank as a whole." },
        { text: "It is a cost for shareholders, so quotes contain it", why: "This is the view of Andersen, Duffie and Song. They add that it is not part of the market value." },
      ],
    },
    {
      question: "A bank's spread doubles, and its report shows a gain from DVA and one from funding benefit. What should you ask?",
      options: [
        { text: "Whether the client has failed", why: "Both numbers are about the bank itself, not about the client." },
        { text: "Whether interest rates have fallen", why: "They could play a role in the exposures, but the doubled spread is the main reason here." },
        { text: "Whether the same effect was counted twice", correct: true, why: "A cheap loan from the client is cheap because the bank may fail. The DVA and the saved spread are largely one thing." },
      ],
    },
  ],
  cards: [
    { id: "17.6/fva", front: "What is the FVA, and for which contracts does it appear?", back: "The value today of the extra interest $s\\,V$ a year on contracts without margin that are hedged with margin: $s\\int\\mathbb E^{\\mathbb Q}[D\\,V]\\,dt$. A cost where $V > 0$, a benefit where $V < 0$." },
    { id: "17.6/two-ways", front: "Two ways to include funding in a value. Which, and what is forbidden?", back: "Discount at overnight plus $s$, or discount at overnight and subtract the FVA. Doing both counts it twice." },
    { id: "17.6/owners", front: "A sure payment $X$ in a year is bought with borrowed money. At which price do owners break even, and at which all claimants together?", back: "Owners: $X/(1+r+s)$. All together: $X/(1+r)$. The gap goes to the old creditors." },
    { id: "17.6/dispute", front: "One argument against FVA in prices, and one for it?", back: "Against (Hull and White): the discount rate belongs to the project, and the extra interest pays for the bank's own chance to fail. For (desks): the interest is paid in cash, and a trade that does not earn it makes the owners poorer." },
    { id: "17.6/dva", front: "Why should one not add DVA and the full funding benefit?", back: "Both come from the bank's own chance to fail. A loan from the client is cheap for the same reason for which the DVA exists." },
    { id: "17.6/margin", front: "Variation margin and initial margin: which one can save interest?", back: "Variation margin can be used by the side that gets it, so it can save interest. Initial margin is locked away, and it only costs." },
  ],
  model: {
    title: "What a contract without margin costs",
    decision: "Which price to offer a client who gives no margin, and whether to ask for margin.",
    equation: "\\mathrm{FVA} \\approx s\\sum_i \\tau\\,\\mathbb E^{\\mathbb Q}\\bigl[D(t_i)\\,V(t_i)\\bigr], \\qquad K_S = \\frac{X}{1+r+s}",
    assumptions: "The hedge offsets the contract and is margined every day (reasonable). One constant spread for borrowing and saving (doubtful). Failures independent of rates (doubtful). One contract alone (false).",
    check: "The added interest agrees with the difference between two discount rates, and with full margin it is zero.",
    matters: "The value of the contract at the start, the funding spread, and what else is in the portfolio.",
    trust: "The size of the cash that must be borrowed, and its interest.",
    doubt: "A single number that adds DVA, funding benefit and capital, without saying who gets each part.",
  },
};
