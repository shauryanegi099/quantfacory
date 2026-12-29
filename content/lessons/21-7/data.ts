import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You work out $1/1.05$ in your head as 0.95. How far off is it?",
      options: [
        { text: "Too large by 5%", why: "The first step already takes the 5% away. What is missing is much smaller." },
        { text: "Too small by about 0.05%", why: "The error is $x^2$, and $0.05^2$ is 0.0025, not 0.0005." },
        { text: "Too small by 0.25% of the true value", correct: true, why: "$(1-x)(1+x) = 1 - x^2$, and $0.05^2 = 0.0025$. The true value is 0.95238." },
      ],
    },
    {
      question: "An economy grows by 20% a year. How does the rule of 70 do?",
      options: [
        { text: "It says 3.5 years, which is 8% too short", correct: true, why: "The exact time is 3.80 years. At 20% the number to divide is 76, not 70." },
        { text: "It is exact, since 70 comes from $\\ln 2$", why: "$100 \\ln 2$ is 69.3, and that is the limit for very slow growth. At 20% the first correction is large." },
        { text: "It says 3.5 years, which is 8% too long", why: "Growth on growth is slower than the continuous rule assumes for the same yearly rate. The truth is 3.80 years." },
      ],
    },
    {
      question: "An option with its strike at the forward price costs 12. The volatility is 30%. What does it cost at 33%?",
      options: [
        { text: "About 15", why: "That would be one unit of price for each point. Here a point is worth 12/30." },
        { text: "About 13.20", correct: true, why: "The price is nearly a straight line in the volatility. A tenth more volatility is a tenth more price." },
        { text: "About 12.60, since the price grows with the root", why: "The root belongs to the time. In the volatility the price is a straight line." },
      ],
    },
    {
      question: "Half of your visitors know the number, the others guess. You sell a ticket at 60. Why is it worth 65 on average?",
      options: [
        { text: "Because the average jar holds 65", why: "The average jar holds 50. The purchase changes what you know." },
        { text: "Because most buyers know the number", why: "Half of the buyers know, the same share as among all visitors. Each kind buys with probability 0.4." },
        { text: "Because half of the buyers know, and for them the jar holds 80", correct: true, why: "$\\frac12 \\times 80 + \\frac12 \\times 50 = 65$. The other half buys tickets worth 50." },
      ],
    },
    {
      question: "Somebody has bought a ticket. Two reasons tell you to raise both prices. Which ones?",
      options: [
        { text: "The purchase is news, and your shelf is one ticket shorter", correct: true, why: "The number is probably larger than you thought. And you would like to buy a ticket back." },
        { text: "You earn more per ticket, and more visitors will come", why: "Higher prices bring fewer buyers. The point is what you have learnt and what you hold." },
        { text: "The spread must grow with every trade", why: "Both prices move in the same direction. The distance between them can stay." },
      ],
    },
    {
      question: "A second stall quotes a little closer than you do, and moves its prices as you do. What happens?",
      options: [
        { text: "You share the visitors", why: "Each visitor compares, and takes the better price." },
        { text: "You get almost no trades, until you come closer too", correct: true, why: "In the cell the wider rule earned nothing. This can go on until the quotes earn next to nothing." },
        { text: "You earn more per trade, so nothing changes", why: "The gain per trade does not help if there are no trades." },
      ],
    },
  ],
  cards: [
    { id: "21.7/division", front: "What does $1/(1+x) \\approx 1-x$ leave out?", back: "The result is too small by the share $x^2$ of the true value, exactly: $(1-x)(1+x) = 1-x^2$." },
    { id: "21.7/seventy", front: "Where is the rule of 70 exact, and in which direction does it fail?", back: "Very nearly at 2% a year. For faster growth it is too short: by 8% at a growth of 20%. The exact top is about $69.3 + 0.35\\,p$." },
    { id: "21.7/option", front: "The price of an option at the forward, in the head? With which error?", back: "$0.4\\,S\\,\\sigma\\sqrt T$, too large by a share of about $0.27\\% + \\sigma^2T/24$. No interest until expiry." },
    { id: "21.7/day", front: "Yearly volatility of 32%: the standard deviation and the average move of a day?", back: "Divide by 16: 2%. Divide by 20: 1.6%. The first uses $\\sqrt{252} = 15.87$, the second also $\\sqrt{2/\\pi} = 0.798$." },
    { id: "21.7/ask", front: "Number uniform on 0 to 100, a share $\\pi$ of visitors knows it, the others have a uniform guess. The break-even ask, and the best ask for one visitor?", back: "$a_0 = 100/(2-\\pi)$, and halfway from there to 100. With $\\pi = \\frac12$: 66.7 and 83.3." },
    { id: "21.7/third", front: "Every second person knows the number, the others guess anywhere in the range. A rule for a break-even quote?", back: "Quote the middle third of the range. The distance from the middle is $\\pi/(2-\\pi)$ of the half width." },
    { id: "21.7/twice", front: "Somebody buys from you twice, at a higher price the second time. Is that as much news as two buyers?", back: "No. One person is one witness. You learn only that the number in their head is above the second price." },
  ],
  model: {
    title: "Two prices for an unknown number",
    decision: "How far bid and ask stand apart, and how far they move after a trade.",
    equation: "g(a) = \\Bigl(1 - \\frac{a}{100}\\Bigr)\\bigl(a - \\mathbb{E}[V \\mid \\text{buy}]\\bigr), \\qquad a_0 = \\frac{100}{2-\\pi}",
    assumptions: "All numbers in the range are equally likely (reasonable). The share of visitors who know is known (doubtful). A visitor knows exactly or not at all (false). There is no other stall (false).",
    check: "400,000 visitors for each of three quotes: the averages lie within 1.96 standard errors of −4, 0 and 4.17. A ticket sold at 60 is worth 64.97 ± 0.13.",
    matters: "The distance of the quotes, and the share of visitors who know. Between 5 and 10 the size of the move after a trade matters little.",
    trust: "The direction: a price that has been taken was too good, on average.",
    doubt: "The exact quote. After 900 evenings the break-even ask is still known only to within six coins.",
  },
};
