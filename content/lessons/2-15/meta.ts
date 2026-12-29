import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "stretch-the-axis", title: "Bend the axis, move the heap", line: "Send evenly spread dots through a curve and watch where they pile up." },
    { slug: "last-to-arrive", title: "Waiting for the last one", line: "Ten friends who are ten minutes late on average keep the group waiting for half an hour." },
    { slug: "best-backtest", title: "The best of 200 useless strategies", line: "Try enough ideas without any skill in them, and one will look brilliant." },
  ],
  terms: [
    { id: "order-statistic", term: "Order statistic", meaning: "The value at a given place after sorting a sample: the smallest, the second smallest, up to the largest." },
    { id: "jacobian", term: "Jacobian", meaning: "The factor by which a change of variables stretches a small piece of length, area or volume." },
    { id: "sharpe-ratio", term: "Sharpe ratio", meaning: "The average yearly return above cash, divided by the yearly standard deviation of the returns." },
  ],
  formulas: [
    { name: "Density after a change of variable", tex: "f_Y(y) = f_X(x)\\,\\Bigl|\\frac{dx}{dy}\\Bigr|, \\quad x = g^{-1}(y)", says: "For Y = g(X) with g one-to-one and smooth. Where g is steep the draws are spread thin, where it is flat they pile up." },
    { name: "Inverse transform", tex: "U \\sim \\text{uniform}(0,1) \\;\\Rightarrow\\; F^{-1}(U) \\sim F", says: "Turns evenly spread random numbers into draws from any distribution whose quantile function you know." },
    { name: "Largest and smallest of n", tex: "\\mathbb P(\\max \\le x) = F(x)^n, \\quad \\mathbb P(\\min > x) = \\bigl(1-F(x)\\bigr)^n", says: "For independent draws from one distribution. All must be below, or all must be above." },
    { name: "Hurdle for the best of n", tex: "z_n = \\Phi^{-1}\\bigl((1-\\alpha)^{1/n}\\bigr)", says: "The best of n independent results without skill passes this with chance α only. For n = 200 and 5% it is 3.47, not 1.64." },
  ],
};
