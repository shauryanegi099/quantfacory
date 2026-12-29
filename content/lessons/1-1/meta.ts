import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "loop-at-work", title: "What a loop does", line: "Watch a computer run five lines of code, month after month, while a savings account fills up." },
    { slug: "small-fee", title: "What a small fee eats", line: "Two funds hold the same shares. One takes 1% a year, and after thirty years a quarter of the money is gone." },
  ],
  terms: [
    { id: "variable", term: "Variable (in a program)", meaning: "A name for a value that the computer remembers. The same name can hold a new value later." },
    { id: "loop", term: "Loop", meaning: "A block of code that the computer repeats, once for every item in a list or as long as a condition holds." },
    { id: "python-function", term: "Function (in a program)", meaning: "A named piece of code with inputs that gives back a result. You write it once and use it with many inputs." },
    { id: "recursion", term: "Recursion", meaning: "A rule that makes the next value from the last one, such as next month's balance from this month's." },
    { id: "closed-form", term: "Closed form", meaning: "A formula that gives the answer in one go, without following every step." },
  ],
  formulas: [
    { name: "Savings account, one month", tex: "B_{k+1} = B_k\\,(1+i) + d", says: "The balance earns interest at the monthly rate i, and then the deposit d arrives." },
    { name: "Balance after n deposits", tex: "B_n = B_0\\,(1+i)^n + d\\;\\frac{(1+i)^n - 1}{i}", says: "For equal deposits at the end of each period and a constant rate i that is not zero. If i = 0 the balance is B₀ + nd." },
    { name: "Share taken by a yearly fee", tex: "1 - \\Bigl(\\frac{1+g-f}{1+g}\\Bigr)^{n}", says: "A fund grows by g a year and takes a fee of f, so that you get g − f. This is the share of a single investment that is gone after n years." },
    { name: "Payment on a loan", tex: "a = \\frac{L\\,i}{1-(1+i)^{-n}}", says: "The equal payment that brings a loan L to zero in n periods at the rate i per period." },
  ],
};
