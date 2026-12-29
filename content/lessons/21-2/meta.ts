import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "one-seed-for-all", title: "One seed for all threads", line: "Four threads, one seed, and a 95% range that holds the price two times in three." },
    { slug: "mean-never-recomputed", title: "A mean that is never recomputed", line: "Each payoff arrives, moves the average a little, adds one rectangle to the spread and is forgotten." },
    { slug: "two-threads-one-generator", title: "Two threads and one generator", line: "Two threads reach for the same list of random numbers. Without a guard, many numbers are handed out twice." },
  ],
  terms: [
    { id: "cpp-class", term: "Class (in C++)", meaning: "A type of your own that keeps some data together with the functions that work on it. Its private data can be changed by these functions only." },
    { id: "virtual-function", term: "Virtual function", meaning: "A function that a base class promises and each derived class fills in for itself. The caller does not need to know which class it has." },
    { id: "thread", term: "Thread", meaning: "One line of work inside a program. Several threads of a program can run at the same time on different cores and see the same memory." },
    { id: "data-race", term: "Data race", meaning: "Two threads use the same place in memory at the same time without a guard, and at least one of them writes. In C++ the result is undefined behaviour." },
    { id: "mutex-lock", term: "Lock", meaning: "A guard that lets one thread at a time into a piece of code. The others wait until it is free. In C++ it is called a mutex." },
    { id: "running-statistics", term: "Running mean and variance", meaning: "A mean and a sum of squared distances that are updated with each new number, so that the numbers themselves need not be stored." },
  ],
  formulas: [
    { name: "Welford's update", tex: "m_n = m_{n-1} + \\frac{x_n - m_{n-1}}{n}, \\qquad S_n = S_{n-1} + (x_n - m_{n-1})(x_n - m_n)", says: "The mean and the sum of squared distances after one more number. The sample variance is S divided by n minus 1." },
    { name: "Joining two running results", tex: "S = S_a + S_b + \\delta^2\\,\\frac{n_a n_b}{n_a + n_b}, \\qquad \\delta = m_b - m_a", says: "Two threads have counted their own paths. The last part comes from the gap between their means." },
    { name: "Error with repeated draws", tex: "\\text{true error} = \\sqrt{k} \\times \\text{printed error}", says: "If k threads use the same seed, every path is counted k times. The printed error is too small by the square root of k." },
  ],
};
