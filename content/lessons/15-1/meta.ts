import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "busiest-minute", title: "The busiest minute of the day", line: "A guard counts once an hour and misses the peak. After 400 days the average is as wrong as after 40." },
    { slug: "price-of-an-average", title: "A price for an average", line: "Twelve month ends, one average, one payoff. Path by path a price without a formula closes in." },
    { slug: "one-budget-two-errors", title: "One budget, two errors", line: "More looks per path miss less and leave fewer paths. The best split makes both errors about equal." },
  ],
  terms: [
    { id: "pilot-run", term: "Pilot run", meaning: "A short first simulation that measures the spread of one result, to find out how many are needed." },
  ],
  formulas: [
    { name: "Range of a simulated price", tex: "\\hat C_n \\pm 1.96\\,\\frac{\\hat s_n}{\\sqrt n}", says: "Covers the luck of the paths, if their payoffs have a finite variance. It knows nothing about a mistake that every path shares." },
    { name: "Paths for a range of ± h", tex: "n = \\Bigl(\\frac{1.96\\,s}{h}\\Bigr)^2", says: "Measure s in a pilot run. Half the range costs four times the paths." },
    { name: "Two errors", tex: "\\mathbb E\\bigl[(\\hat C_n - C)^2\\bigr] = (C' - C)^2 + \\frac{s^2}{n}", says: "What the program gets wrong on average, squared, plus the luck." },
    { name: "Best split of a budget", tex: "m^* = \\Bigl(\\frac{2\\beta\\,b^2\\,W}{s^2}\\Bigr)^{1/(2\\beta+1)}", says: "Steps per path, if W random numbers are to be shared out and m steps leave an error of b/m^β." },
  ],
};
