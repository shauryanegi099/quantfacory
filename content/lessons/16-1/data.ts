import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Two banks lend for one year. One asks for 6% with a payment every month, the other one for 6% in one payment at the end. Which loan costs less?",
      options: [
        { text: "The one with the single payment", correct: true, why: "Its yearly cost is exactly 6%. The other one costs $1.005^{12} - 1 = 6.17\\%$, because interest is due earlier and earns interest for the bank." },
        { text: "The one with monthly payments", why: "Paying earlier is a disadvantage for the one who pays. In yearly terms this loan costs 6.17%." },
        { text: "Both cost the same, 6%", why: "The two numbers are the same, but they are in different units. Convert before you compare." },
      ],
    },
    {
      question: "A contract says 5%, actual days over 360. What is the same loan called in a contract with actual days over 365?",
      options: [
        { text: "4.93%", why: "That is $5\\% \\times 360/365$, the conversion in the other direction. A larger number under the days needs a larger rate for the same money." },
        { text: "5%, because the days are the same", why: "The days are the same, but they are divided by another number. The interest would differ by 1.4%." },
        { text: "5.07%", correct: true, why: "$5\\% \\times \\frac{365}{360} = 5.07\\%$. Then rate times days over 365 gives the same money as before." },
      ],
    },
    {
      question: "The zero rate is 3% for four years and 3% for five years, with continuous interest. What is the forward rate for the fifth year?",
      options: [
        { text: "Less than 3%", why: "Then the average over five years would have fallen below 3%." },
        { text: "3%", correct: true, why: "$(3\\% \\times 5 - 3\\% \\times 4)/1 = 3\\%$. An average that does not move has just taken in its own value." },
        { text: "It cannot be known today", why: "The floating rate of year five cannot be known. The forward rate can: lend for five years and borrow for four, and it is locked in." },
      ],
    },
    {
      question: "Zero rates rise with the date. Two ten-year bonds of the same government are both priced exactly right. One has a coupon of 1%, the other one of 9%. What about their yields?",
      options: [
        { text: "The bond with the 9% coupon has the higher yield", why: "It pays more, but it also costs more. The yield mixes the zero rates of its payments, and more of its value arrives early, where rates are lower." },
        { text: "Both are equal, or one of the bonds is badly priced", why: "This holds on a flat curve only. On any other curve two fair bonds can have different yields." },
        { text: "The bond with the 1% coupon has the higher yield", correct: true, why: "Nearly all its value comes from the last payment, so its yield is close to the ten-year zero rate, the highest of the ten." },
      ],
    },
    {
      question: "You know the size of a loan. What else do you need to turn “4.8%” into an amount of interest?",
      options: [
        { text: "The dates, how interest is compounded, and the day count", correct: true, why: "Without all three, the number has no unit. The same 4.8% can mean different amounts." },
        { text: "Only the two dates", why: "The dates give a number of days. The contract must still say what these days are divided by, and whether interest earns interest." },
        { text: "The dates and what the central bank will do", why: "The rate in the contract is fixed. What rates do later does not change this amount." },
      ],
    },
  ],
  cards: [
    { id: "16.1/convert", front: "Convert between a yearly rate $R$, a rate $R_m$ with $m$ payments a year, and a continuous rate $r$.", back: "$1 + R = \\left(1 + \\frac{R_m}{m}\\right)^m = e^r$. All three describe the same growth over one year." },
    { id: "16.1/days", front: "A rate counts actual days over 360. How do you write it over 365?", back: "Multiply by $\\frac{365}{360}$. So 5% becomes 5.07%, and both give the same money for the same days." },
    { id: "16.1/zero", front: "What is the zero rate $z(T)$?", back: "The rate for money lent today and paid back in one payment at $T$: $z(T) = -\\frac{\\ln D(T)}{T}$ with continuous interest." },
    { id: "16.1/forward", front: "Get the forward rate from two zero rates (continuous interest).", back: "$f = \\dfrac{z_2T_2 - z_1T_1}{T_2 - T_1}$. For a very short loan at $T$ it becomes $z(T) + T z'(T)$." },
    { id: "16.1/average", front: "When does the forward rate lie above the zero rate?", back: "Exactly when the zero rate is rising. The zero rate is the average of the forward rates up to $T$." },
    { id: "16.1/par", front: "What is the par rate, and how is it found?", back: "The coupon with which a bond costs its face value: $c_n = \\dfrac{1 - D_n}{D_1 + \\dots + D_n}$ for yearly payments." },
    { id: "16.1/yield", front: "Why can two fairly priced bonds with the same last date have different yields?", back: "A yield mixes the zero rates of all payments, weighted by how much value each one carries. Another coupon means other weights." },
  ],
  model: {
    title: "Price from a discount curve",
    decision: "Whether a bond or a loan is cheap, when offers use different units.",
    equation: "P = \\sum_i C_i\\,D(T_i), \\qquad z(T) = -\\frac{\\ln D(T)}{T}, \\qquad f = z + T z'",
    assumptions: "All payments are certain (doubtful for most borrowers). One can lend and borrow at the curve (reasonable for a large bank). The discount factor is known for every date (doubtful between quoted dates).",
    check: "A loan for year four, built out of a four-year and a three-year loan, earns the forward rate. The curve can be rebuilt from the par rates alone.",
    matters: "Which unit a rate is in, and one rate for all payments against one for each.",
    trust: "It for payments that are certain, on dates close to quoted ones.",
    doubt: "Forward rates far out: a small error in a zero rate is multiplied by the number of years.",
  },
};
