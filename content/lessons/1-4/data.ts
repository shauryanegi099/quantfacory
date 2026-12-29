import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "One price in the middle of a file is wrong. Which of these is still right?",
      options: [
        { text: "The volatility of the year", why: "The two false returns are squared and added. They cannot cancel in a sum of squares." },
        { text: "The sum of all log returns", correct: true, why: "One return is too high by $\\delta$ and the next one too low by the same $\\delta$. The sum is $\\log(P_{\\text{last}}/P_{\\text{first}})$, and neither of those prices is wrong." },
        { text: "The largest return of the year", why: "The wrong price makes two false returns, and with a large mistake one of them is very likely the largest of the year." },
      ],
    },
    {
      question: "What does `np.log(close).diff()` give for the first row?",
      options: [
        { text: "0", why: "Zero would mean that the price did not move. We do not know that. It would also pull the volatility down." },
        { text: "An error, because there is no row above", why: "pandas marks the gap and goes on. That is useful, and it means that you have to notice the mark yourself." },
        { text: "NaN, the mark for a missing value", correct: true, why: "There is no row above the first one, so there is no return. `dropna()` leaves it out." },
      ],
    },
    {
      question: "Your cleaned returns contain one of −16%, ten times a typical day. The next day's return is +0.3%. What do you do?",
      options: [
        { text: "Keep it, and find out what happened that day", correct: true, why: "The price did not come back, so this is not a typing mistake of one row. It may be news, and then it belongs in the data. It may be a share split, and then the earlier prices must be adjusted." },
        { text: "Delete it, ten typical days are impossible", why: "A normal model with constant volatility gives them practically no chance. Real shares do fall like this, and a risk number without such days is too low." },
        { text: "Replace the price by the average of its neighbours", why: "The price before and the price after belong to two different levels. The average between them was never a price, and the fall would still be there, cut into two." },
      ],
    },
    {
      question: "Two files cover the same 250 days, but file B lacks day 100. The true correlation is 0.60. You pair the rows by position. About what do you measure?",
      options: [
        { text: "0.60, one day in 250 cannot matter", why: "The missing day shifts every row after it. 150 rows then pair different days." },
        { text: "0.24", correct: true, why: "Only the first 100 of 250 rows pair the same day. $0.60 \\times 100/250 = 0.24$." },
        { text: "0.36", why: "This is the share of the rows *after* the gap. Those are the ones that are out of step and add nothing." },
      ],
    },
    {
      question: "A share has a volatility of 16% a year. A row covers four trading days, because three days are missing. How large is a typical return in this row?",
      options: [
        { text: "About 1%, like any other row", why: "1% is a typical single day: $16\\%/\\sqrt{252}$. This row holds four days of moves." },
        { text: "About 4%", why: "The moves of four days partly cancel. Their variances add up, and the typical size grows with the square root." },
        { text: "About 2%", correct: true, why: "$\\sqrt 4 = 2$ typical days of 1% each. That is why each return is divided by $\\sqrt{d}$ before the rows are compared." },
      ],
    },
    {
      question: "`drop_duplicates()` ran, and the file still has two rows for 6 May. How can that be?",
      options: [
        { text: "The two rows differ in some column, such as the price", correct: true, why: "It removes rows that are equal in **every** column. Two prices for one day are a contradiction, and no program can know which one is right. Look at the source." },
        { text: "It only works if the rows stand next to each other", why: "It compares all rows of the table, wherever they stand." },
        { text: "It marks the rows and does not remove them", why: "That is what `duplicated()` does. `drop_duplicates()` gives back a table without the repeated rows. But you must store that table under a name." },
      ],
    },
  ],
  cards: [
    { id: "1.4/one-line", front: "`close` holds prices labelled by date. Which line gives the log returns?", back: "`np.log(close).diff().dropna()`. The first row has no row above it, so its return is NaN and is left out." },
    { id: "1.4/typo", front: "One price in the middle of a file is too high. What happens to the returns, their sum and the volatility?", back: "Two returns are wrong, by $+\\delta$ and $-\\delta$. The **sum** stays right. The **volatility** rises, because the squares add $2\\delta^2$." },
    { id: "1.4/news", front: "How do you tell a typing mistake from a crash in a table of returns?", back: "A mistake in one row comes straight back: two large returns with opposite signs. A crash leaves one large return and a new price level." },
    { id: "1.4/gap", front: "A row covers $d$ trading days. How do you compare its return with that of a single day?", back: "Divide it by $\\sqrt d$. The variances of independent days add up, so the typical size grows with the square root." },
    { id: "1.4/align", front: "Why should two price files be joined by date and not by position?", back: "One missing day shifts every later row. Those pairs join different days, and the measured correlation falls to about $w\\rho$, where $w$ is the share of rows that still match." },
    { id: "1.4/raw", front: "What do you do with the raw file while cleaning?", back: "Never change it. Every rule stands in code, with the number of rows it removed, so that anybody can repeat it." },
  ],
  model: {
    title: "Log returns from a price file",
    decision: "How large a position may be, from a volatility that was measured on a file with mistakes in it.",
    equation: "r_i = \\log\\frac{P_i}{P_{i-1}}, \\qquad \\hat\\sigma = \\sqrt{252}\\;\\operatorname{sd}\\!\\Bigl(\\frac{r_i}{\\sqrt{d_i}}\\Bigr)",
    assumptions: "Every weekday is a trading day (doubtful: holidays). Daily returns are independent (reasonable, apart from their size). Prices are adjusted for splits (check). Volatility is constant (false).",
    check: "The log returns add up to the whole move. On a file without mistakes the careful and the plain volatility are equal. A wrong price raises the variance by exactly the amount in the theorem.",
    matters: "The size of a single wrong price. Repeated and missing rows hardly matter for one share, and matter a lot when two files are paired row by row.",
    trust: "The volatility of a cleaned file, as an average over its years.",
    doubt: "This one number as a description of any single year, and any rule that deletes rows without showing them to you.",
  },
};
