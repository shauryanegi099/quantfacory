import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "bus-wait", title: "Ten minutes at the bus stop", line: "Three bus lines with the same average wait, and three different futures once you have waited." },
    { slug: "uniform-machine", title: "One machine, any shape", line: "Equally likely heights fall through a curve and pile up as any distribution you like." },
    { slug: "add-or-multiply", title: "Added or multiplied", line: "The same random pushes make a bell when they add up and a lognormal when they multiply." },
  ],
  terms: [
    { id: "uniform-distribution", term: "Uniform distribution", meaning: "Every value in a range is equally likely, and nothing outside it can happen." },
    { id: "exponential-distribution", term: "Exponential distribution", meaning: "The waiting time for something that is equally likely to happen at every moment, however long you have waited already." },
    { id: "normal-distribution", term: "Normal distribution", meaning: "The bell curve. It appears when many small independent effects are added up. Two numbers fix it: the mean and the standard deviation." },
    { id: "memoryless", term: "Memoryless", meaning: "Having waited already tells you nothing about how much longer it will take. Among continuous waiting times, only the exponential has this property." },
    { id: "median", term: "Median", meaning: "The middle outcome: half of the outcomes lie below it and half above." },
    { id: "arrival-rate", term: "Rate", meaning: "How many events happen per unit of time on average. One bus every 10 minutes is a rate of 0.1 per minute." },
  ],
  formulas: [
    { name: "Exponential waiting time", tex: "\\mathbb P(T > t) = e^{-\\lambda t}, \\qquad \\mathbb E[T] = \\operatorname{sd}(T) = \\frac1\\lambda", says: "The wait for something that happens at a constant rate λ. It has no memory." },
    { name: "Any normal from the standard one", tex: "X = \\mu + \\sigma Z, \\qquad \\mathbb P(X \\le x) = \\Phi\\left(\\frac{x-\\mu}{\\sigma}\\right)", says: "Count the distance from the mean in standard deviations, then use one table." },
    { name: "Lognormal: middle and average", tex: "X = e^{m + sZ}: \\qquad \\text{median } e^{m}, \\qquad \\mathbb E[X] = e^{m + s^2/2}", says: "The average is above the middle outcome, and the gap grows with the spread." },
    { name: "Inverse transform", tex: "U \\text{ uniform on } (0,1) \\;\\Rightarrow\\; F^{-1}(U) \\text{ has distribution function } F", says: "How a computer makes draws from any distribution." },
  ],
};
