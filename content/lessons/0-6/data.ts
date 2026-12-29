import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What is $(2, 3, 1)\\cdot(4, 0, 5)$?",
      options: [
        { text: "$(8, 0, 5)$", why: "These are the products of the entries. The dot product adds them up, and the result is one number." },
        { text: "13", correct: true, why: "$2\\times4 + 3\\times0 + 1\\times5 = 13$." },
        { text: "54", why: "This multiplies the two sums, $6\\times9$. Entries only meet their partner in the same place." },
      ],
    },
    {
      question: "A matrix has 3 rows and 2 columns. What can you multiply it by from the right?",
      options: [
        { text: "A list of 3 numbers", why: "Each row has 2 entries, so it needs a list of 2 to pair up with. A list of 3 fits on the *left*." },
        { text: "Any list, the missing entries count as zero", why: "The sizes have to fit. A program that filled in zeros would hide a mistake." },
        { text: "A list of 2 numbers", correct: true, why: "Each row of length 2 meets the list of length 2. There are 3 rows, so the result has 3 numbers." },
      ],
    },
    {
      question: "Two investments bring risks of 6% and 8%, with a correlation of 0. What is the risk of both together?",
      options: [
        { text: "10%", correct: true, why: "A right angle: $\\sqrt{6^2+8^2} = 10$." },
        { text: "14%", why: "That is the sum. It holds only if they move exactly in step, with a correlation of 1." },
        { text: "7%", why: "That is the average of the two. A risk that you add never disappears just because it is uncorrelated." },
      ],
    },
    {
      question: "Which entries of the covariance matrix decide the risk of an equally weighted portfolio of 100 stocks?",
      options: [
        { text: "The 100 variances on the diagonal", why: "They get a total weight of only $100/100^2 = 1\\%$. There are far more pairs than stocks." },
        { text: "The 9,900 covariances beside it", correct: true, why: "They have 99% of the weight. In a large portfolio, what the stocks have in common is nearly all that counts." },
        { text: "The single largest variance", why: "One stock has a weight of 1%, and its variance enters with $0.01^2$." },
      ],
    },
    {
      question: "You want to remove gamma and vega with two options, and the computer reports a singular matrix. That is one whose determinant is zero. What is the likely reason?",
      options: [
        { text: "Both options have the same expiry", correct: true, why: "For one expiry, the Black-Scholes vega is the same multiple of gamma at every strike. The second option brings nothing new." },
        { text: "The amounts are too large for the computer", why: "Size is no problem for a computer. The trouble is that one row of the table is a multiple of the other." },
        { text: "One option is a call and the other a put", why: "Calls and puts mix without trouble. What matters is whether their gamma and vega stand in different proportions." },
      ],
    },
  ],
  cards: [
    { id: "0.6/dot", front: "How do you compute a dot product, and what kind of thing comes out?", back: "Multiply the lists entry by entry and add up. One number comes out." },
    { id: "0.6/matvec", front: "Give the two ways to read $Ax$.", back: "Row by row: one dot product for each row. Column by column: the columns of $A$, mixed in the amounts $x$." },
    { id: "0.6/angle", front: "What does $a\\cdot b = |a||b|\\cos\\theta$ say when the dot product is zero?", back: "The two arrows stand at a right angle (or one of them has length zero)." },
    { id: "0.6/portfolio", front: "Give the formula for the variance of a portfolio with weights $w$.", back: "$w^{\\mathsf T}\\Sigma\\,w$, with $\\Sigma_{ij} = \\sigma_i\\sigma_j\\rho_{ij}$." },
    { id: "0.6/arrows", front: "Two uncorrelated risks of 10% each. What is the total, and why?", back: "**14.1%**. Uncorrelated risks stand at a right angle: $\\sqrt{10^2+10^2}$." },
    { id: "0.6/order", front: "May you change the order in $AB$? May you move the brackets in $(AB)x$?", back: "Not the order: $AB \\neq BA$ in general. The brackets, yes: $(AB)x = A(Bx)$." },
    { id: "0.6/singular", front: "When do two equations in two unknowns have exactly one solution?", back: "When $ad - bc \\neq 0$. Otherwise the two lines are parallel or the same." },
  ],
  model: {
    title: "The risk of a fund with four investments",
    decision: "Whether the fund keeps within its risk limit of 12% a year.",
    equation: "\\sigma_p = \\sqrt{w^{\\mathsf T}\\Sigma\\,w}",
    assumptions: "The weights stay fixed (doubtful, they drift with prices). One matrix describes all days (false). Volatility is a good measure of the danger (doubtful when returns have large jumps). The correlations are known (doubtful, they are estimates).",
    check: "Two investments by hand, a double loop, the case where all move in step, and a simulation.",
    matters: "The volatility of the stocks, which bring 70% of the risk with 40% of the money, and correlations that rise together.",
    trust: "The formula, and the ranking of who brings the risk on ordinary days.",
    doubt: "The matrix on the days that matter. In a storm the correlations rise, and the fund's risk is about three times as high.",
  },
};
