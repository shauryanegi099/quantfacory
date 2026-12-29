import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A book has a total vega of 0: +400 per point for one month, −400 for one year. In a calm week the one-month quote falls by 2 points and the one-year quote by half a point. What is the result?",
      options: [
        { text: "About 0, because the vega is 0", why: "The total is the result only if both quotes move by the same number of points." },
        { text: "−600", correct: true, why: "$400 \\times (-2) - 400 \\times (-0.5) = -800 + 200$." },
        { text: "+600", why: "You are long the quote that fell more." },
        { text: "−1,000", why: "The one-year part is short, so its falling quote earns 200." },
      ],
    },
    {
      question: "You want gamma and vega at zero and then delta. Which tools do you need at least?",
      options: [
        { text: "Shares and two options of the same expiry", why: "Within one expiry gamma and vega have the same ratio in every option (with one volatility). Two of them give one equation twice." },
        { text: "Shares and one option", why: "One option can bring gamma to zero *or* vega, only by luck both." },
        { text: "Shares and two options of different expiries", correct: true, why: "Two equations with two different ratios, and the shares repair the delta at the end." },
      ],
    },
    {
      question: "4,000 sold puts are worth 78 in money altogether and have a gamma of −18. Why can they be the most dangerous line of a book?",
      options: [
        { text: "After a large fall their gamma and their delta are many times as large", correct: true, why: "They are far from the price today. When the price comes near the strike, they behave like 4,000 puts at the strike." },
        { text: "Because sold options have a loss without limit", why: "A sold put can lose at most the strike. And the danger here is not about the limit but about the size near the strike." },
        { text: "They cannot be, the report would show it", why: "The report shows slopes at today's price. That is exactly what misses them." },
      ],
    },
    {
      question: "In a scenario table the largest loss is in the last column on the left. What do you do first?",
      options: [
        { text: "Report this number as the worst case", why: "Behind the edge the loss may go on growing. You have seen where the table ends, not where the loss ends." },
        { text: "Make the table wider and look again", correct: true, why: "If the loss still grows, the number depends on where you stopped, and not on the book." },
        { text: "Make the steps in the middle smaller", why: "Useful near strikes that expire soon, but it does not answer what happens behind the edge." },
      ],
    },
    {
      question: "Which position keeps you busiest on its last day, if you hedge every five minutes?",
      options: [
        { text: "10,000 sold calls with strike 90, share at 100", why: "Nobody doubts any more that they will be used. The hedge is 10,000 shares and stays there." },
        { text: "10,000 sold calls with strike 115, share at 100", why: "They will expire without value. The hedge is 0." },
        { text: "1,000 sold calls with strike 100, share at 100", correct: true, why: "Whether you need 1,000 shares or none changes with every small move, and faster towards the end." },
      ],
    },
    {
      question: "Two desks each have a worst loss of 5,000 in the same scenario table. They are put into one book. What is the worst loss of the book?",
      options: [
        { text: "At most 10,000, and less if their bad fields are different", correct: true, why: "In each field the losses add. They reach 10,000 only if both have their worst day in the same field." },
        { text: "Exactly 10,000", why: "Only if both have their worst day in the same field." },
        { text: "5,000, because netting removes one of them", why: "Netting removes only what goes in opposite directions. If both sold the same put, nothing cancels." },
        { text: "It can be more than 10,000 because of correlation", why: "In a fixed table that cannot happen: in no field does either desk lose more than 5,000." },
      ],
    },
  ],
  cards: [
    { id: "12.7/add", front: "Which Greeks of a book may be added to one number?", back: "Delta and gamma on the same share. Vega only if all volatilities move by the same number of points; otherwise it is a list by expiry and strike." },
    { id: "12.7/zero", front: "On what does a zero in a book's gamma depend?", back: "On today's price, on the time (it changes at the next expiry), and on large parts with opposite signs." },
    { id: "12.7/table", front: "What does a scenario table show that single Greeks hide?", back: "Positions far from the price that matter only after a large move, and moves of price and volatility together. The book is priced again in each field." },
    { id: "12.7/order", front: "In which order do you hedge gamma, vega and delta?", back: "Gamma and vega first, with two options of different expiries. Then delta with shares, because the options bring a delta of their own." },
    { id: "12.7/gross", front: "What does the gross vega limit?", back: "The cost if quotes move apart: with moves of at most $m$ per bucket, at most $m\\sum_j\\lvert\\mathcal V_j\\rvert$." },
    { id: "12.7/lastday", front: "Why is a strike near the price dangerous on the last day?", back: "The hedge jumps between nothing and everything with small moves. If the price ends at the strike, you do not know which hedge you need." },
    { id: "12.7/netting", front: "Why is the worst loss of one book at most the sum of the worst losses of its parts?", back: "In each scenario every part loses at most its own worst loss. The book reaches the sum only if all parts share their worst scenario." },
  ],
  model: {
    title: "An options book",
    decision: "Which positions to reduce, how to hedge the rest, and whether the book is inside its limit.",
    equation: "\\begin{aligned} R(m,x) ={}& V(S+m,\\sigma+x) \\\\ &- V(S,\\sigma) + h\\,m \\end{aligned}",
    assumptions: "One underlying, one model for all lines, the same move of all volatilities in a field.",
    check: "The lines add up to the book, a small move agrees with the Greeks, and the netted worst loss is not above the sum of the single ones.",
    matters: "Sold options far from the price, and how far the scenario table reaches.",
    trust: "Sums of Greeks for small moves until the next expiry.",
    doubt: "Any zero whose parts you have not seen, and prices at which you hope to get out on a bad day.",
  },
};
