import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A share closes at 80 and pays a dividend of 2 to everybody who owns it at the close. In the morning it opens at 78. What has the owner earned overnight?",
      options: [
        { text: "$-2.5\\%$", why: "That is the change in the price alone. The owner also has 2 in cash." },
        { text: "$0\\%$", correct: true, why: "$78 + 2 = 80$. A part of the value has moved from the share into the owner's pocket." },
        { text: "$+2.5\\%$", why: "That would count the dividend and forget that the price fell by it." },
      ],
    },
    {
      question: "In an index weighted by size, company X has 20% of the weight and rises by 5%. All others stand still. What does the index do?",
      options: [
        { text: "It rises by 1%", correct: true, why: "Weight times move: $0.20 \\times 5\\% = 1\\%$." },
        { text: "It rises by 5%", why: "Only if X were the whole index. Four fifths of it did not move." },
        { text: "It depends on how many companies there are", why: "The number does not matter. The weight already says how much X counts." },
      ],
    },
    {
      question: "A small company in an index is replaced by a much larger one. What happens to the level at that moment?",
      options: [
        { text: "It jumps up, because the list is worth more", why: "That would show a gain that no owner has made. The divisor is there to prevent it." },
        { text: "It falls, because the divisor gets larger", why: "The divisor does get larger, but by the same factor as the value of the list, so the level stays." },
        { text: "Nothing, because the divisor is adjusted", correct: true, why: "The new divisor is chosen so that the level is the same just before and just after." },
      ],
    },
    {
      question: "You reinvest every dividend for 30 years. What decides how many shares you end up with?",
      options: [
        { text: "Whether the price went up", why: "A higher price gives larger dividends and also makes new shares dearer. The two cancel." },
        { text: "The dividends as a part of the price, and how many there were", correct: true, why: "Each one multiplies the number of shares by $1/(1-\\delta)$. The price drops out." },
        { text: "How early you bought and at what price", why: "The entry price decides what you paid. It does not appear in the number of shares that one share grows into." },
      ],
    },
    {
      question: "A foreign share rises by 10%, and its currency falls by 5% against yours. What is your return?",
      options: [
        { text: "$+15\\%$", why: "The currency fell, so it takes something away." },
        { text: "$+5\\%$", why: "Close, as the sum of both moves. The currency also takes 5% of the gain." },
        { text: "$+4.5\\%$", correct: true, why: "$1.10 \\times 0.95 = 1.045$." },
      ],
    },
  ],
  cards: [
    { id: "9.3/drop", front: "Why does a share fall when it pays a dividend?", back: "Tomorrow's buyer no longer gets the payment. Without other news $S_{\\text{after}} = S_{\\text{before}} - D$, or somebody has free money." },
    { id: "9.3/count", front: "One share, every dividend reinvested. How many shares after time $T$?", back: "$e^{qT}$, whatever the price does on the way. $q$ is the dividend yield as a continuous rate." },
    { id: "9.3/index", front: "How do you get the return of an index from its companies?", back: "Weight times return, added up: $R_I = \\sum_i w_i R_i$, with the weights at the **start** of the period." },
    { id: "9.3/divisor", front: "What is the divisor of an index for?", back: "It keeps the level unchanged when the list of companies changes. The level then moves only when prices do." },
    { id: "9.3/price-total", front: "Price index and total-return index: what is the difference?", back: "The price index drops with every dividend. The total-return index reinvests them. After many years the gap is large." },
    { id: "9.3/abroad", front: "A foreign share: how do you get the return in your own money?", back: "Multiply the growth factors: $(1+R_{\\text{abroad}})(1+R_{\\text{currency}})-1$. Logarithms of the factors add up." },
    { id: "9.3/cash", front: "Why are contracts on an index usually settled in cash?", back: "An index is a number and cannot be handed over. One would have to deliver tiny parts of every company. So the difference is paid in money." },
  ],
  model: {
    title: "An index as a basket of shares",
    decision: "What a price move or a dividend of one company does to a position in the index.",
    equation: "I = \\frac{1}{d}\\sum_i N_i S_i",
    assumptions: "The list and the numbers of shares stay fixed between changes (reasonable). All prices are from the same moment (doubtful for shares that rarely trade). Dividends flow evenly over the year (false).",
    check: "Weights times returns give the move of the level. A change of members leaves the level alone. A dividend lowers the level by exactly the points paid out.",
    matters: "Which dividends fall between today and the date you care about, and the weight of the largest companies.",
    trust: "The arithmetic, for one day or for many years.",
    doubt: "A steady dividend yield over a few weeks. In the synthetic data one month paid almost five times what the yield suggests.",
  },
};
