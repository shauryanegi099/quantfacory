import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The program says “balance = 100”, then “balance = balance + 50”. What does the second line mean?",
      options: [
        { text: "It is an equation, and it has no solution", why: "In maths it would be. In Python a single = is an instruction: work out the right side, then store it under the name on the left." },
        { text: "Work out 100 + 50 and store 150 under the name balance", correct: true, why: "The right side is worked out first, with the old value. Then the name gets the new value, and the 100 is forgotten." },
        { text: "It makes a second variable that is also called balance", why: "A name holds one value at a time. The new value takes the place of the old one." },
      ],
    },
    {
      question: "How often does “for k in range(12):” run its block, and what is “k” in the last round?",
      options: [
        { text: "12 times, and k is 12", why: "The count is right. But range starts at 0, so the twelfth value is 11." },
        { text: "11 times, and k is 11", why: "The values are 0, 1, …, 11. Count them with the zero, and there are twelve." },
        { text: "12 times, and k is 11", correct: true, why: "“range(12)” gives 0, 1, …, 11. These are twelve numbers, and 12 itself is not among them." },
      ],
    },
    {
      question: "You save 200 a month at 5% a year. Why is the interest of the first year 55.77 and not 5% of 2,400, which is 120?",
      options: [
        { text: "Most of the money was in the account for only a part of the year", correct: true, why: "The first deposit earns for eleven months, the last for none. On average the money was there for less than half of the year." },
        { text: "Because the interest is compounded monthly", why: "Compounding makes the interest a little larger, not smaller. The timing of the deposits is what cuts it in half." },
        { text: "Because 5% a year is less than 0.4167% a month", why: "Twelve months at 0.4167% do give a little more, 5.12%. But that makes the interest larger, and it cannot explain why 64 are missing." },
      ],
    },
    {
      question: "A fund grows by 5% a year before a fee of 1%. Roughly what share of a single investment has the fee taken after 30 years?",
      options: [
        { text: "1%", why: "That is the fee of one year. It is taken again in each of the thirty years." },
        { text: "25%", correct: true, why: "Each year you keep $1.04/1.05$ of what you would have had. $(1.04/1.05)^{30} = 0.75$." },
        { text: "30%", why: "Adding up thirty times 1% overstates it. Each fee is taken from a sum that earlier fees have already made smaller." },
      ],
    },
    {
      question: "The loop and the formula differ by 0.00000000058 on a balance of 166,452. What do you conclude?",
      options: [
        { text: "One of the two has a small mistake that will grow", why: "A wrong formula or a wrong count of months would show up in the first digits. One month too many adds 894." },
        { text: "The formula is only an approximation", why: "It is exact. The proof uses no approximation at all." },
        { text: "They agree. The computer rounds after about 16 digits", correct: true, why: "The difference is in the sixteenth digit. Each step is rounded a little, and the two ways round at different places." },
      ],
    },
    {
      question: "A strategy trades its whole portfolio once a day and pays 0.05% each time. There are 252 trading days. What happens to a gain of 10% before costs?",
      options: [
        { text: "It becomes a loss of 3%", correct: true, why: "$1.10 \\times 0.9995^{252} = 1.10 \\times 0.8816 = 0.970$. The cost is small, but the loop runs 252 times." },
        { text: "It becomes a gain of 9.95%", why: "This takes the cost off once. It is paid on every trading day." },
        { text: "It becomes a gain of 9.5%", why: "This would fit about ten trades a year. Here there are 252, and together they take almost 12%." },
      ],
    },
  ],
  cards: [
    { id: "1.1/assign", front: "What does the line “balance = balance + 50” tell the computer?", back: "Work out the right side with the **old** value, then store the result under the name on the left. It is an instruction, not an equation." },
    { id: "1.1/range", front: "Which numbers does “range(5)” give?", back: "0, 1, 2, 3, 4. **Five numbers, starting at 0**, and 5 is not among them." },
    { id: "1.1/indent", front: "How does Python know which lines belong to a loop?", back: "They are **indented** under the line that ends with a colon. The first line back at the left edge runs once, after the loop." },
    { id: "1.1/account", front: "Write the rule of a savings account for one month.", back: "$B_{k+1} = B_k(1+i) + d$, with $i$ the interest per month and $d$ the deposit at the end of the month." },
    { id: "1.1/closed", front: "What is the balance after $n$ deposits, starting from zero?", back: "$d\\,\\frac{(1+i)^n - 1}{i}$ for $i \\ne 0$. For $i = 0$ it is $nd$." },
    { id: "1.1/fee", front: "A fund grows by $g$ a year before a fee of $f$. What share of a single investment is gone after $n$ years?", back: "$1 - \\bigl(\\frac{1+g-f}{1+g}\\bigr)^n$. For 5%, 1% and 30 years: **25%**." },
    { id: "1.1/check", front: "Name three quick checks for a new program that computes a balance.", back: "One month (only the deposit is there), a rate of zero (deposits times months), and the closed form for a normal case." },
  ],
  model: {
    title: "A savings account",
    decision: "Which fund to save in, and how long to save.",
    equation: "B_{k+1} = B_k\\,(1+i) + d",
    assumptions: "The deposit arrives every month (doubtful). The rate is the same for thirty years (false). Interest is added at the end of each month (reasonable). There is no inflation (false).",
    check: "The loop agrees with the closed form to 14 digits. One month gives 200, and a rate of zero gives 72,000.",
    matters: "The years. Twice as many years give 3.7 times the money, while the deposit only counts in proportion.",
    trust: "Comparisons between two accounts: the cost of a fee, or of starting later.",
    doubt: "The final amount itself. One constant rate missed a cut from 5% to 2% in the synthetic statement, and its error bars did not warn of it.",
  },
};
