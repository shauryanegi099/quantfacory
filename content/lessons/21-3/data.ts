import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You join 500 orders with their fills and add up the fees of the orders. Some orders have several fills. What do you get?",
      options: [
        { text: "The right sum, because each fee belongs to one order", why: "It belongs to one order, but the join copies it into the row of each fill." },
        { text: "A sum that is too large or too small", correct: true, why: "Orders with several fills count several times, and orders without a fill disappear. The two errors can even hide each other." },
        { text: "An error message", why: "Several matches are not an error. The join returns every pair that matches, as it was asked to." },
      ],
    },
    {
      question: "Which quote belongs to a trade at 10:15:30 if you want to know what the trade cost?",
      options: [
        { text: "The last one at or before 10:15:30", correct: true, why: "It is the newest quote that was known at that moment, as far as the time stamps tell." },
        { text: "The nearest one in time", why: "The nearest one may come after the trade. Then it already contains the move that the trade made." },
        { text: "The average of the quotes in that minute", why: "Half a minute of that average lies in the future of the trade." },
      ],
    },
    {
      question: "SUM(qty) OVER (PARTITION BY sym ORDER BY at) shows the same running position for two trades of one share in the same second. Why?",
      options: [
        { text: "The database has mixed up the shares", why: "PARTITION BY sym keeps the shares apart. The reason lies in the order." },
        { text: "Rows with equal values in ORDER BY are counted together", correct: true, why: "By default the window reaches up to the current row and its peers. A second column in the ORDER BY removes the tie." },
        { text: "Two trades in one second are always a duplicate", why: "They can be two real trades. Only the number of the trade can tell." },
      ],
    },
    {
      question: "Your trades are in Indian time and the quotes in UTC. You join the last quote before each trade without changing anything. What happens?",
      options: [
        { text: "The join finds nothing", why: "It finds a quote for nearly every trade. That is why nobody notices." },
        { text: "Each trade gets a quote that is 5 hours and 30 minutes old", why: "It is the other way round. 09:30 in India is 04:00 UTC, so a quote stamped 09:15 UTC comes much later than the trade." },
        { text: "Each trade gets a quote from hours later", correct: true, why: "A quote stamped 09:15 UTC was made at 14:45 in India. The join takes it for a quote from before 09:30." },
      ],
    },
    {
      question: "A company gives out one new share for every four, and the raw prices are not adjusted. What does the volatility of the year look like?",
      options: [
        { text: "Too high, because of one false loss of 20%", correct: true, why: "The price falls by a fifth without any loss for the owner. One such day can dominate the sum of squares of a whole year." },
        { text: "Unchanged, because it is only one day", why: "Volatility squares the daily changes. A single day of −20% weighs as much as hundreds of normal days." },
        { text: "Too low, because prices are lower afterwards", why: "Volatility is measured on relative changes, so the level does not matter. The jump does." },
      ],
    },
    {
      question: "What does a point-in-time table store that a normal table does not?",
      options: [
        { text: "The prices of every second", why: "How fine the times are is another question. A daily table can be point-in-time." },
        { text: "Every version of a number, with the moment from which it was known", correct: true, why: "So you can ask what the table would have said on any day, and a later correction does not overwrite the past." },
        { text: "Only numbers that will never be corrected", why: "Nobody knows beforehand which ones those are. The table keeps the old version and the correction." },
      ],
    },
  ],
  cards: [
    { id: "21.3/join-rows", front: "How many rows does a join return, and what does it do to a sum over the first table?", back: "One row for every matching pair, $\\sum_k a_k b_k$. Each value counts as often as its row has partners. Make the second table unique by key first." },
    { id: "21.3/asof", front: "Write the core of an as-of join in SQL.", back: "`WHERE q.at <= t.at ORDER BY q.at DESC LIMIT 1`: the newest quote that was known at the time of the trade." },
    { id: "21.3/frame", front: "How far does a window with ORDER BY reach by default?", back: "From the first row up to the current row and all rows that tie with it. So LAST_VALUE gives the current row, and ties get the same running sum." },
    { id: "21.3/duplicates", front: "How do you remove duplicates without losing real trades?", back: "By the number of the trade. Two trades can have the same time, price and size and still be two trades." },
    { id: "21.3/null", front: "Why can `NOT IN` return nothing if the list contains a NULL?", back: "A comparison with NULL is neither true nor false, so the condition is never true. Use `NOT EXISTS`, or take the NULLs out." },
    { id: "21.3/known", front: "A report is corrected in July. What must a backtest for May see?", back: "The version of May. Keep every version with the moment from which it was known, and ask for `known_from <= day`." },
    { id: "21.3/count", front: "Which cheap test finds most wrong joins?", back: "Write down how many rows you expect before you run the query. Then count them." },
  ],
  model: {
    title: "The cost of a trade against the last known quote",
    decision: "Which broker gets the next order.",
    equation: "c_i = p_i - m_{q(t_i)}, \\qquad q(t) = \\max\\{\\, j : s_j \\le t \\,\\}",
    assumptions: "The table of quotes is complete (reasonable). Both tables were stamped by clocks that agree (doubtful). The cost does not depend on the size of the trade (false).",
    check: "SQL, pandas and a search through all quotes give the same quote for each of 1,500 trades, and there is one row for each trade.",
    matters: "The clock, and only in one direction. If the quotes are stamped a second too early, the cost falls from 5.0 to 4.0 cents.",
    trust: "The average cost, if the number of rows is right and both tables use one clock.",
    doubt: "Any cost far below half the spread. A quote from the future has probably slipped in.",
  },
};
