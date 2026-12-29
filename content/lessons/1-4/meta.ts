import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "one-wrong-price", title: "One wrong price", line: "Two swapped digits in one row of a price file more than double the volatility of the whole year." },
    { slug: "rows-out-of-step", title: "Rows out of step", line: "One file lacks one day. Pair the rows by position, and the link between two shares falls apart." },
  ],
  terms: [
    { id: "data-frame", term: "DataFrame", meaning: "A table in pandas: named columns, and a label for every row." },
    { id: "pandas-series", term: "Series (in pandas)", meaning: "One column of a table together with its row labels, such as prices labelled by date." },
    { id: "index-labels", term: "Index (in pandas)", meaning: "The labels of the rows. For prices these are the dates. pandas matches rows by label and not by position." },
    { id: "nan", term: "NaN", meaning: "Not a number: the mark for a value that is missing. Any sum with a NaN in it is NaN, unless the program leaves it out." },
    { id: "alignment", term: "Alignment", meaning: "Matching the rows of two tables by their labels, so that each day meets the same day." },
    { id: "stock-split", term: "Share split", meaning: "A company swaps each share for several new ones. The price falls by about that factor, and nobody has lost anything." },
    { id: "volatility-target", term: "Volatility target", meaning: "A rule that sets the size of a position so that it swings by a fixed amount a year. Twice the volatility means half the position." },
  ],
  formulas: [
    { name: "Log-return model for dated rows", tex: "r_i = \\log\\frac{P_i}{P_{i-1}}, \\qquad \\frac{r_i}{\\sqrt{d_i}} \\text{ has the spread of one day}", says: "d counts the trading days since the row above. For independent daily returns with the same variance." },
    { name: "What one wrong price does", tex: "\\sum (r_i-\\bar r)^2 \\;\\text{ rises by }\\; 2\\delta^2 + 2\\delta\\,(r_s - r_{s+1})", says: "The price in row s, not the first or last, is wrong by the factor e to the δ. The sum of the returns does not change." },
    { name: "Correlation of files out of step", tex: "\\hat\\rho \\approx w\\,\\rho", says: "w is the share of rows in which both files speak of the same day. For returns that are independent from day to day." },
  ],
};
