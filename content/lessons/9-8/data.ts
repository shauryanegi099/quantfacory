import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A swap has a notional of 50 million. The fixed rate is 4%, and the floating rate of the year comes out at 3.2%. What is paid at the end of the year?",
      options: [
        { text: "50 million one way and 50 million back", why: "The notional is only there to calculate with. In an ordinary interest rate swap it is not handed over." },
        { text: "The fixed side pays 2 million", why: "That is its gross payment. The two payments fall on the same day, so only the difference is paid." },
        { text: "The fixed side pays 400,000", correct: true, why: "$50{,}000{,}000 \\times (4\\% - 3.2\\%) = 400{,}000$. The floating side came out lower, so the fixed side pays." },
      ],
    },
    {
      question: "The fair fixed rate for five years is 4%, and the floating rate today is 2.5%. What does this tell you?",
      options: [
        { text: "That today's forward rates average 4%, weighted with discount factors", correct: true, why: "This is the meaning of the swap rate. It follows from prices of today and holds whatever anybody expects." },
        { text: "That the bank adds 1.5 points for itself", why: "At the fair rate the swap is worth zero. A bank earns by quoting a little beside the fair rate, not through the distance to today's floating rate." },
        { text: "That floating rates will rise to more than 4%", why: "Forward rates can be locked in today. They are not a promise, and not even a pure forecast, because they may contain a reward for risk." },
      ],
    },
    {
      question: "Every forward rate came true. The forward rates rise from year to year. What is the swap worth to the side that pays fixed, right after the first payment?",
      options: [
        { text: "Zero, since nothing unexpected happened", why: "Zero was the value of all payments together. The first one is gone, and it was a loss for the fixed side. The rest must be a gain." },
        { text: "More than zero", correct: true, why: "The fixed side has paid more than it received. What is left is worth exactly that amount to it." },
        { text: "Less than zero", why: "It has just paid money and received none, but that is the past. The payments that are left are in its favour." },
      ],
    },
    {
      question: "You pay fixed in a swap. In terms of bonds, what do you hold?",
      options: [
        { text: "You own a fixed bond and owe a floating one", why: "That is the other side of the contract. It receives the fixed coupons." },
        { text: "You own both bonds", why: "Then you would receive both kinds of interest. In a swap you receive one and pay the other." },
        { text: "You own a floating bond and owe a fixed one", correct: true, why: "You receive floating interest and pay fixed coupons. The two repayments at the end cancel. So you gain when rates rise, because the bond that you owe loses value." },
      ],
    },
    {
      question: "What does a clearing house change for a pension fund that receives fixed for 30 years?",
      options: [
        { text: "A loss in value must be paid in cash at once, and the fund no longer depends on one partner", correct: true, why: "The daily payments protect against a failing partner. Their price is that cash must be at hand when rates rise." },
        { text: "The fund can no longer lose when rates rise", why: "The value of the swap moves as before. Clearing changes who stands on the other side and when money is paid." },
        { text: "All risk of failure is gone", why: "The clearing house itself stands on the other side now. It has several layers of protection, but the risk sits in one place, and it is not zero." },
      ],
    },
  ],
  cards: [
    { id: "9.8/what", front: "What do the two sides of an interest rate swap pay?", back: "One pays a fixed rate, the other a floating rate, on the same notional. Only the difference is paid, and the notional is never handed over." },
    { id: "9.8/rate", front: "Give the swap rate from discount factors, with one curve.", back: "$S = \\dfrac{1 - D_n}{\\sum_i \\tau_i D_i}$. It makes a new swap worth zero." },
    { id: "9.8/average", front: "In what sense is the swap rate an average?", back: "It is the average of the forward rates, weighted with $\\tau_i D_i$: length of the period times discount factor. With equal periods and positive rates, early ones count a little more." },
    { id: "9.8/floating", front: "With one curve for everything, why is the floating side worth $N(1 - D_n)$, without any forecast?", back: "Lend $N$ overnight again and again, take out the interest on each payment date, and at the end give back $N$. That costs $N$ today less $N D_n$." },
    { id: "9.8/bonds", front: "Write a swap that pays fixed as two bonds. When does it gain?", back: "Own a floating bond, owe a fixed one: $V = N - P_{\\text{fixed}}$ right after a payment, if one curve does everything. It gains when rates **rise**." },
    { id: "9.8/clearing", front: "What does a clearing house change in a swap, and what not?", back: "It stands between the two sides, and changes in value are paid in cash every day. What the payments are worth stays the same. The risk of a failing partner shrinks, and the need for cash grows." },
  ],
  model: {
    title: "Fair rate of an interest rate swap",
    decision: "Whether to accept a quoted fixed rate, and what it costs to leave an old swap.",
    equation: "S = \\frac{1 - D_n}{\\sum_i \\tau_i D_i}, \\qquad V = N\\,(1 - D_n - K\\,A), \\qquad A = \\sum_i \\tau_i D_i",
    assumptions: "Both sides keep paying (doubtful, better with daily margin). Money can be lent at the floating rate itself (reasonable for an overnight rate). One curve gives both the forward rates and the discount factors (doubtful in general).",
    check: "A floating loan and a fixed bond, together with the swap, leave nothing over in 10,000 made-up futures.",
    matters: "A move of all rates together, and the length of the swap. The volatility of rates does not enter the fair rate.",
    trust: "It for the value right after a payment, and for what a bad quote costs on day one.",
    doubt: "It as a forecast of floating rates, and as a promise that you can wait until the end. Cash may be due long before.",
  },
};
