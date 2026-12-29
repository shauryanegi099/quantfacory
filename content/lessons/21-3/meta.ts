import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "rows-that-multiply", title: "Rows that multiply", line: "Four fees add up to 100. After one join they add up to 170, and no error message appears." },
    { slug: "last-known-quote", title: "The last quote that was known", line: "Join each trade with the next quote in the place of the last one, and more than half of the cost disappears." },
    { slug: "what-was-known", title: "What the table knew that day", line: "A strategy without any skill earns 1.9% a month, because the database has corrected its past." },
  ],
  terms: [
    { id: "sql", term: "SQL", meaning: "The language for questions to a database. You describe the table that you want, and the database decides how to find it." },
    { id: "join-tables", term: "Join", meaning: "Bringing two tables together. The result has one row for every pair of rows that match, so a row can appear several times." },
    { id: "group-by", term: "GROUP BY", meaning: "Puts rows with the same value into one group and returns one row for each group, for example with a sum or a count." },
    { id: "window-function", term: "Window function", meaning: "A calculation over neighbouring rows, such as a running sum, that keeps every row. In SQL it is written with OVER." },
    { id: "as-of-join", term: "As-of join", meaning: "Joins each row with the last row of another table that was known at its time, for example a trade with the last quote before it." },
    { id: "sql-null", term: "NULL", meaning: "The mark for a missing value in a database. It is not zero, and a comparison with it is neither true nor false." },
    { id: "utc", term: "UTC", meaning: "The common time of the world, without summer time. Local times are given as a distance from it, such as +05:30 for India." },
  ],
  formulas: [
    { name: "Rows after a join", tex: "\\text{rows} = \\sum_k a_k b_k", says: "The key k appears in a rows of the first table and in b rows of the second. A sum over the first table then counts each of its rows b times." },
    { name: "Last known quote", tex: "q(t) = \\max\\{\\, j : s_j \\le t \\,\\}", says: "The newest quote whose time s is not after the time t of the trade. It never looks into the future." },
    { name: "Volume-weighted average price", tex: "\\frac{\\sum_i p_i v_i}{\\sum_i v_i}", says: "Prices p weighted with the quantities v. The plain average of the prices ignores how much was traded at each of them." },
  ],
};
