import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Two banks build a curve from the same six quotes. Both curves give back every quote exactly. For a loan in year four they still differ by 30 basis points. What is the reason?",
      options: [
        { text: "One of the two has made a mistake in the bootstrap", why: "Then one of the quotes would not come out. Both curves pass that test." },
        { text: "The quotes do not contain this rate, and each bank has a rule of its own for the gap", correct: true, why: "The quotes for three and five years fix what years four and five bring together. How it is shared between the two years comes from the rule." },
        { text: "One of the banks counts the days in another way", why: "That would change the quoted contracts as well, and not only the loan in the gap." },
      ],
    },
    {
      question: "The zero rate is 3% for every date up to five years. After that it is drawn as a straight line that climbs by 0.1 points a year. What is the forward rate just after year five?",
      options: [
        { text: "3.5%", correct: true, why: "$f = z + T z' = 3\\% + 5 \\times 0.1\\% = 3.5\\%$. A kink in the zero rate is a jump in the forward rate, five times as large as the change of slope." },
        { text: "3%, because the zero rate has no jump", why: "The zero rate has a kink there. The forward rate contains its slope, multiplied by the time." },
        { text: "3.1%", why: "This adds the slope once. An average over five years needs five times as much extra in its newest part." },
      ],
    },
    {
      question: "With flat forward rates between the dates, only the five-year quote rises. Quotes exist for 1, 2, 3, 5, 7 and 10 years. What happens to the forward rates for years six and seven?",
      options: [
        { text: "They rise by the same amount as the quote", why: "Then the seven-year contract would no longer cost 1, because its first five years have already become dearer." },
        { text: "They stay where they are", why: "Something must give way: years four and five rise, and the seven-year quote has not moved." },
        { text: "They fall", correct: true, why: "Years four and five now bring more. For the seven-year quote to stay the same, years six and seven must bring less." },
      ],
    },
    {
      question: "A loan pays an overnight rate, compounded day by day over three months. When is the interest known?",
      options: [
        { text: "At the end of the three months", correct: true, why: "It is built from the rates of all the nights in between. A three-month LIBOR loan was different: its rate was fixed at the start." },
        { text: "At the start, like the rate of a three-month LIBOR loan", why: "At the start only the first night has a rate. A swap can turn the sum into a fixed rate, but that is another contract." },
        { text: "When the central bank publishes a forecast", why: "The contract uses the published rates of past nights. Forecasts do not enter it." },
      ],
    },
    {
      question: "Which of these values changes most when you go from flat forward rates to straight lines in the zero rate? All are on 100 million, with quotes for three and five years.",
      options: [
        { text: "A swap over five years at the quoted rate", why: "Both curves are built so that exactly this contract has the value 0." },
        { text: "A payment of 100 million after five years", why: "The curve reaches a quoted date there. The value moves by about 9,000 only." },
        { text: "A loan in year five alone", correct: true, why: "It lies inside the gap. Its value moves by about 274,000, as much as if the five-year quote had moved by 12 basis points." },
      ],
    },
    {
      question: "The last quote is for ten years. Your code uses `np.interp` on $\\ln D$ and is asked for year twelve. What does it do?",
      options: [
        { text: "It stops with an error", why: "`np.interp` gives an answer for any date. Outside the known points it repeats the value at the edge." },
        { text: "It repeats the last value, so money earns nothing after year ten", correct: true, why: "A constant $\\ln D$ means forward rates of zero. Decide on a rule for the time after the last quote and write it down." },
        { text: "It continues the last forward rate", why: "That would be a sensible rule, but this function does not follow it. It holds the value and not the slope." },
      ],
    },
  ],
  cards: [
    { id: "16.2/bootstrap", front: "What does it mean to bootstrap a curve?", back: "Take the quotes from short to long. For each one, find the discount factor at its last date with which the contract costs what the market asks. Earlier factors stay as they are." },
    { id: "16.2/next", front: "Yearly quotes without a gap: how do you get $D_n$ from $S_n$?", back: "$D_n = \\dfrac{1 - S_n\\,(D_1 + \\dots + D_{n-1})}{1 + S_n}$, because the contract costs $S_n(D_1 + \\dots + D_n) + D_n = 1$." },
    { id: "16.2/flat", front: "Which curve do you draw with straight lines if forward rates should be flat between the dates?", back: "$\\ln D(T)$. Its slope is minus the forward rate." },
    { id: "16.2/saw", front: "What do straight lines in the zero rate do to the forward rate?", back: "It climbs or falls twice as fast as the zero rate inside a stretch, and jumps at the quoted date $T_b$ by $T_b$ times the change of slope." },
    { id: "16.2/test", front: "A curve gives back every quote. What have you checked, and what not?", back: "The calculation is checked. The values between the quoted dates are not: other rules pass the same test with other values there." },
    { id: "16.2/bump", front: "Quotes for three, five and seven years, flat forward rates. The five-year quote rises. Who moves?", back: "Years four and five rise by about 5/2 of the change. Years six and seven fall. Before year three nothing moves, and after year seven almost nothing." },
    { id: "16.2/overnight", front: "How does a compounded overnight rate differ from three-month LIBOR?", back: "It is made from actual loans over one night and is known at the end of the period. LIBOR was built from what a panel of banks submitted, for a loan over the whole term, and was known at the start." },
  ],
  model: {
    title: "Discount curve from swap quotes",
    decision: "Which rate to name for a date or a loan that nobody quotes, and how wide the margin must be.",
    equation: "S_n\\,(D_1 + \\dots + D_n) + D_n = 1 \\quad\\text{for every quote}, \\qquad \\ln D \\text{ straight between quoted dates}",
    assumptions: "The quotes can be traded (reasonable for the usual terms). The floating rate is the rate we discount with (reasonable for overnight swaps). Forward rates are flat between quotes (a choice).",
    check: "Every quote comes back to the last digit. Years without a gap agree with the formula by hand.",
    matters: "The rule for the gap, for anything that starts or ends inside it. One quote, for all years before and after its date.",
    trust: "Discount factors and swaps that end at quoted dates.",
    doubt: "Forward rates for one single year inside a gap, and everything after the last quote.",
  },
};
